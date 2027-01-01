import { useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Lightbulb, Sun } from "lucide-react";

const views = [
  {
    src: "/brand/salon.webp",
    label: "Interior",
    alt: "A seated iron lamp casting warm light across a marble console",
    width: 1672,
    height: 941,
  },
  {
    src: "/brand/atelier.webp",
    label: "Studio",
    alt: "Close view of the iron fittings and glowing filament",
    width: 1536,
    height: 1024,
  },
];

export function LampStudy({ subtitle }: { subtitle?: string | null }) {
  const [scene, setScene] = useState(0);
  const [brightness, setBrightness] = useState(90);
  const [previous, setPrevious] = useState(90);
  function adjust(level: number) {
    if (level > 0) setPrevious(level);
    setBrightness(level);
  }
  return (
    <section
      className="pa-hero"
      aria-label="Lighting studio"
      style={{ "--intensity": brightness / 100 } as CSSProperties}
    >
      <div className="pa-art">
        {views.map(({ src, alt, width, height }, i) => (
          <img
            key={src}
            src={src}
            alt={alt}
            aria-hidden={scene !== i}
            width={width}
            height={height}
            fetchPriority={i === 0 ? "high" : "low"}
            className={scene === i ? "is-lit" : ""}
          />
        ))}
      </div>
      <div className="pa-wrap pa-intro">
        <div className="pa-copy">
          <p className="pa-kicker">Handcrafted in Beirut</p>
          <h1>
            Sculpted Steel.
            <br /> <em>Living Light.</em>
          </h1>
          <p className="pa-description">
            {subtitle ||
              "Industrial pipe lamps and bespoke steel installations, crafted by hand in Lebanon."}
          </p>
          <div className="pa-ctas">
            <Link className="pa-btn pa-gold" to="/shop">
              Shop collection <ArrowRight size={17} />
            </Link>
            <Link
              className="pa-btn pa-glass"
              to="/category/$slug"
              params={{ slug: "custom-installation" }}
            >
              Custom work <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="pa-studio">
          <div className="pa-scenes pa-glass" role="group" aria-label="Lamp view">
            {views.map(({ label }, i) => (
              <button key={label} aria-pressed={scene === i} onClick={() => setScene(i)}>
                {label}
              </button>
            ))}
          </div>
          <div className="pa-dimmer pa-glass">
            <button
              role="switch"
              className="pa-light"
              aria-checked={brightness > 0}
              aria-label="Lamp light"
              onClick={() => adjust(brightness ? 0 : previous)}
            >
              <Lightbulb size={18} />
            </button>
            <input
              type="range"
              aria-label="Lamp brightness"
              aria-valuetext={brightness + "%"}
              min={0}
              max={100}
              step={1}
              value={brightness}
              onChange={(e) => adjust(e.currentTarget.valueAsNumber)}
            />
            <Sun aria-hidden size={17} />
          </div>
        </div>
      </div>
    </section>
  );
}
