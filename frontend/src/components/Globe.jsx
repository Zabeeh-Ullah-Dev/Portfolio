import { useRef, useState } from "react";
import { geoGraticule10, geoOrthographic, geoPath, geoDistance } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/land-110m.json";
import { LocateFixed } from "lucide-react";
const land = feature(world, world.objects.land),
  grid = geoGraticule10();
const home = [71.52, 34.01];
export default function Globe() {
  const [angle, set] = useState(0),
    drag = useRef(null);
  const center = [58 + angle, 25];
  const projection = geoOrthographic()
    .scale(173)
    .translate([200, 200])
    .rotate([-center[0], -center[1]]);
  const path = geoPath(projection);
  const [x, y] = projection(home);
  const change = (a) => set(Math.min(180, Math.max(-180, Math.round(a))));
  return (
    <>
      <div
        className="planet"
        role="slider"
        tabIndex={0}
        aria-label="Rotate Earth, use left and right keys"
        aria-valuenow={angle}
        aria-valuemin={-180}
        aria-valuemax={180}
        aria-valuetext={angle + " degrees from starting position"}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [angle, e.clientX];
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (drag.current)
            change(
              drag.current[0] +
                ((drag.current[1] - e.clientX) * 215) /
                  e.currentTarget.clientWidth,
            );
        }}
        onKeyDown={(e) => {
          const moves = {
            ArrowLeft: angle - 10,
            ArrowRight: angle + 10,
            Home: -180,
            End: 180,
          };
          if (Object.hasOwn(moves, e.key)) {
            e.preventDefault();
            change(moves[e.key]);
          }
        }}
      >
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <radialGradient id="sea" cx=".32" cy=".21" r=".8">
              <stop stopColor="#174567" />
              <stop offset=".85" stopColor="#040e21" />
              <stop offset="1" stopColor="#175577" />
            </radialGradient>
            <pattern
              id="land"
              width="3.4"
              height="3.4"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r="1.05" fill="var(--accent)" />
            </pattern>
          </defs>
          <circle
            cx="200"
            cy="200"
            r="192"
            fill="none"
            stroke="#6087a5"
            strokeDasharray="1 5"
          />
          <circle cx="200" cy="200" r="174" fill="url(#sea)" stroke="#7adfff" />
          <path
            d={path(grid)}
            stroke="#92c5f33b"
            strokeWidth=".4"
            fill="none"
          />
          <path d={path(land)} fill="url(#land)" />
          {geoDistance(center, home) < Math.PI / 2 && (
            <g transform={"translate(" + x + " " + y + ")"}>
              <circle r="12" fill="none" stroke="white" className="beacon" />
              <circle r="5" fill="#fff" stroke="#071423" />
              {x < 304 && (
                <>
                  <path
                    d="M0 0l20 -25h55"
                    stroke="white"
                    fill="none"
                    strokeWidth="1"
                  />
                  <rect
                    x="18"
                    y="-47"
                    width="70"
                    height="23"
                    fill="white"
                    rx="5"
                  />
                  <text
                    x="53"
                    y="-31"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Peshawar
                  </text>
                </>
              )}
            </g>
          )}
        </svg>
      </div>
      <button
        className="locate"
        onClick={() => set(0)}
        aria-label="Recenter on Peshawar"
      >
        <LocateFixed />
      </button>
    </>
  );
}
