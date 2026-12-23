import { useState } from "react";
import { COLORS, FONT_DISPLAY, chip } from "../theme";
import FaceImg from "./FaceImg";

// A minister's face, or their initials when there is no photograph. The image fades in over its own circle, so nothing moves when it arrives.
export default function CabinetAvatar({ url, name, color, size = 64 }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const box = { width: size, height: size, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" };
  if (!url || errored) {
    return (
      <div aria-hidden="true" style={{ ...box, ...chip(color), fontFamily: FONT_DISPLAY, fontSize: size * 0.32, fontWeight: 600 }}>
        {name?.split(/\s+/).map((w) => w[0]).slice(-2).join("").toUpperCase()}
      </div>
    );
  }
  return (
    <div aria-hidden="true" style={{ ...box, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, overflow: "hidden" }}>
      <FaceImg size={size} loading="lazy" src={url} onLoad={() => setLoaded(true)} onError={() => setErrored(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center", opacity: loaded ? 1 : 0, transition: "opacity 0.25s ease" }} />
    </div>
  );
}
