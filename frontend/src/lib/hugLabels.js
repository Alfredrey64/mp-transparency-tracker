// A button with wrapped words stays as wide as the room it was given, not as its longest line, so any shading behind it spills past the words.
// This measures the lines as laid out and narrows each label button to them.
export function hugLabels(stage) {
  if (!stage) return undefined;
  let off = false;
  const fit = () => {
    if (off) return;
    for (const button of stage.querySelectorAll(".mfl-labels button")) {
      button.style.width = "";
      const box = button.getBoundingClientRect();
      if (!box.width || !button.offsetWidth) continue;
      const scale = box.width / button.offsetWidth; // a magnified page reports screen sizes
      let left = Infinity, right = -Infinity;
      for (const part of button.children) {
        // a picture counts as its whole circle, words as the lines they are laid out on
        const whole = part.classList.contains("lf");
        const range = document.createRange();
        if (!whole) range.selectNodeContents(part);
        for (const line of whole ? [part.getBoundingClientRect()] : range.getClientRects?.() ?? []) { left = Math.min(left, line.left); right = Math.max(right, line.right); }
      }
      if (right <= left) continue;
      const pad = parseFloat(getComputedStyle(button).paddingLeft) || 0;
      button.style.width = `${Math.ceil((right - left) / scale + pad * 2) + 1}px`;
    }
  };
  fit();
  document.fonts?.ready.then(fit);
  return () => { off = true; };
}
