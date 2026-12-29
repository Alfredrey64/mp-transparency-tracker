import { useState } from "react";
import { TANK_LOGOS } from "../data/thinkTankProfiles";

// A think tank's own mark, or its initials where the site holds none.
const initials = (name) => name.replace(/^The /, "").split(/[\s’'-]+/).filter((w) => /^[A-Z0-9]/.test(w)).slice(0, 3).map((w) => w[0]).join("");

export function TankLogo({ name, size }) {
  const slug = TANK_LOGOS[name];
  const [broken, setBroken] = useState(false);
  return (
    <span className="tt-logo" style={{ "--ls": `${size}px` }} data-logo={slug && !broken ? "" : undefined} aria-hidden="true">
      {slug && !broken ? <img src={`/tanks/${slug}.webp`} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setBroken(true)} /> : <b>{initials(name)}</b>}
    </span>
  );
}
