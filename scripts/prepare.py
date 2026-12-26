"""Build the React offline snapshot from the server's public seed and PR log."""

import json
import struct
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
public = root / "frontend/public"


def read(name):
    return json.loads((root / "backend" / name).read_text(encoding="utf-8"))


def check_image(path, expected=None):
    file = public / path.lstrip("/")
    with file.open("rb") as source:
        data = source.read(30)
    if data[8:12] != b"WEBP":
        raise ValueError(f"Invalid WebP file: {file.name}")
    if expected:
        if data[12:16] == b"VP8X":
            dims = tuple(
                1 + int.from_bytes(data[i : i + 3], "little") for i in (24, 27)
            )
        elif data[12:16] == b"VP8 ":
            dims = struct.unpack_from("<HH", data, 26)
        else:
            raise ValueError(f"Unsupported WebP header: {file}")
        if dims != expected:
            raise ValueError(f"Expected a {expected} VP8 gallery image at {file}")


def prepare():
    seed = read("seed.json")
    data = {key: seed[key] for key in ("projects", "credentials")}
    data["prs"] = sorted(read("merged.json"), key=lambda row: row["date"], reverse=True)
    for records in data.values():
        for item in records:
            for field in ["link", "repo"]:
                if item.get(field):
                    url = urlsplit(item[field])
                    if url.scheme != "https" or not url.hostname:
                        raise ValueError(f'Expected a secure link for {item["title"]}')
    for i, project in enumerate(data["projects"]):
        check_image(project["image"])
        check_image(f"mobile{i}.webp")
        check_image(f"studio/stage{i}.webp", (1360, 850))
        check_image(f"studio/thumb{i}.webp", (328, 205))
    for i in range(len(data["credentials"])):
        check_image(f"certificate{i}.webp")
        check_image(f"credentials/{i}.webp")
    out = root / "frontend/src/services/data.json"
    encoded = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if not out.exists() or out.read_text(encoding="utf-8") != encoded:
        out.write_text(encoded, encoding="utf-8")
    print("Validated portfolio files and prepared public snapshot.")


if __name__ == "__main__":
    prepare()
