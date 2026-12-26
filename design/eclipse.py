"""Render the original atmospheric corona and deep-space field from seeded noise."""

import numpy as np
from scipy.ndimage import zoom, gaussian_filter
from PIL import Image
from pathlib import Path

dest = Path(__file__).resolve().parents[1] / "frontend/public"
rng = np.random.default_rng(17)
N = 1800


def noise(n):
    return zoom(rng.standard_normal((n, n)).astype("f"), N / n, order=2)


def save(arr, name):
    Image.fromarray(np.clip(arr, 0, 255).astype("uint8")).save(dest / name, quality=94)


def rgb(value, col):
    return value[..., None] * np.array(col, dtype="f")


y, x = np.mgrid[-1 : 1 : N * 1j, -1 : 1 : N * 1j].astype("f")
r = np.hypot(x, y)
t = np.arctan2(y, x)
cloud = sum(noise(5 * 2**i) * (0.75**i) for i in range(9))
s = rng.uniform(size=r.shape)
stars = (s > 0.9983) * rng.uniform(0, 150, size=r.shape)
field = gaussian_filter(stars, 0.56) * 2 + gaussian_filter(stars, 2) * 2.4
sky = rgb(field, (0.75, 0.92, 1)) + rgb(
    np.exp(-(((y + x * 0.39 + cloud * 0.05) / 0.49) ** 2)) * np.maximum(0, 2 + cloud),
    (2, 6, 11),
)
save(sky, "sky.webp")
d = r - 0.598
light = np.clip(0.8 - 0.5 * y + 0.22 * x + 0.13 * cloud, 0.22, 1.4)
rays = sum(
    rng.uniform(0.01, 0.038) * np.sin(t * rng.integers(17, 940) + rng.uniform(0, 6))
    for i in range(74)
)
outer = np.maximum(0, 1 + rays * 0.53 + 0.14 * cloud) * np.exp(-np.abs(d) * 9) * light
a = np.exp(-np.abs(d) * 39) * light
b = np.exp(-np.abs(d) * 158) * light
base = (
    rgb(outer, (6, 82, 170))
    + rgb(a, (13, 107, 139))
    + rgb(b, (82, 150, 175))
    + rgb(np.exp(-np.abs(d) * 640), (230, 255, 255))
)
base += rgb(np.exp(-((x - 0.45) ** 2 + (y + 0.392) ** 2) * 90), (145, 163, 164))
base += rgb(np.exp(-((x + 0.557) ** 2 + (y - 0.21) ** 2) * 140), (65, 130, 172))
base += rgb((d < 0) * np.maximum(0, 1 + cloud * 0.48), (2, 10, 18))
save(base * np.clip((1 - r[..., None]) * 6, 0, 1), "corona.webp")
