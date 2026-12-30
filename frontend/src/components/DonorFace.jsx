/** @jsxImportSource react */
import { useState } from "react";
import FaceImg from "./FaceImg";
import Glyph from "./Glyph";
import { donorFace, donorInitials } from "../lib/donorFaces";
import "../donorface.css";

// The square or round beside a donor, a recipient or a party: its mark, flag or photo where the site has one it has checked (lib/donorFaces.js), and initials where it does not.
// `photo` is a member's own portrait, used instead of the lookup. Decoration: the name is always written beside it.
export default function DonorFace({ name, status, photo, size = 48, rank }) {
  const [bad, setBad] = useState(null);
  const found = photo ? { kind: "photo", src: photo } : donorFace(name);
  const face = found && bad !== found.src ? found : null;
  const person = face ? face.kind === "photo" : status === "Individual";
  const fail = () => setBad(found.src);
  return (
    <span className="df" data-kind={face?.kind ?? "none"} data-round={person ? "1" : undefined} style={{ "--df": `${size}px` }} aria-hidden="true">
      {face?.kind === "photo" ? <FaceImg src={face.src} size={size} onError={fail} loading="lazy" />
        : face ? <img src={face.src} alt="" loading="lazy" decoding="async" onError={fail} />
          : <em>{donorInitials(name, status)}</em>}
      {rank != null && <i><Glyph text={rank} /></i>}
    </span>
  );
}
