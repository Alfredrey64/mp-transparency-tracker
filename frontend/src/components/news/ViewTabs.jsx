/** @jsxImportSource react */
import "./viewtabs.css";

// The four ways into "In the news", each with a small drawing of what is behind it: today's papers, one story told three ways, a plan on its way to law,
// and an owner with its titles. The drawings are decoration: the words under each say the same.

const Sheet = ({ x, y, turn = 0, w = 44, h = 52, lines = 3, cls }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <g className={cls}>
      <rect className="vt-paper" x={-w / 2} y={-h / 2} width={w} height={h} rx="4" />
      <rect className="vt-ink" x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height="6" rx="1.5" />
      <rect className="vt-soft" x={-w / 2 + 6} y={-h / 2 + 16} width={(w - 14) / 2} height="12" rx="1.5" />
      {Array.from({ length: lines }, (_, i) => <rect key={i} className="vt-soft" x={i < 2 ? 2 : -w / 2 + 6} y={-h / 2 + 16 + i * 7} width={i < 2 ? w / 2 - 8 : w - 16} height="3" rx="1.5" />)}
    </g>
  </g>
);

const ART = {
  headlines: (
    <>
      <Sheet x={52} y={40} turn={-11} cls="vt-fan-l" />
      <Sheet x={108} y={40} turn={11} cls="vt-fan-r" />
      <Sheet x={80} y={37} w={50} h={56} lines={5} />
      <circle className="vt-ping" cx="106" cy="12" r="7" /><circle className="vt-live" cx="106" cy="12" r="5" />
    </>
  ),
  compare: (
    <>
      <circle className="vt-paper" cx="28" cy="36" r="13" /><circle className="vt-ink" cx="28" cy="36" r="5" />
      {[10, 36, 62].map((y, i) => (
        <g key={y}>
          <path className="vt-wire" d={`M41 36C62 36 60 ${y} 80 ${y}`} />
          <g className="vt-slip" style={{ "--i": i }}>
            <rect className="vt-paper" x="80" y={y - 10} width="66" height="20" rx="5" />
            <rect className="vt-soft" x="86" y={y - 5} width="52" height="3.500" rx="1.700" />
            <rect className="vt-soft" x="86" y={y + 2} width="34" height="3.500" rx="1.700" />
            <rect className="vt-mark" x={[104, 86, 118][i]} y={i === 1 ? y + 0.5 : y - 6.5} width="20" height="6.500" rx="2" />
          </g>
        </g>
      ))}
    </>
  ),
  proposals: (
    <>
      <path className="vt-wire" d="M20 46H140" />
      <path className="vt-run" d="M20 46H140" pathLength="1" />
      {[20, 60, 100].map((x, i) => <g key={x}><circle className="vt-paper" cx={x} cy="46" r="8" /><circle className="vt-step" style={{ "--i": i }} cx={x} cy="46" r="4" /></g>)}
      <circle className="vt-paper" cx="140" cy="46" r="13" /><path className="vt-tick" d="M134 46l4.500 4.500 8-9" />
      <g className="vt-bob">
        <rect className="vt-paper" x="49" y="6" width="22" height="26" rx="3" />
        <path className="vt-rule" d="M54 13h12M54 19h12M54 25h7" />
      </g>
    </>
  ),
  owners: (
    <>
      <path className="vt-wire" d="M80 24V36M80 36H34v10M80 36h46v10M80 36v10" />
      <circle className="vt-paper" cx="80" cy="15" r="12" /><circle className="vt-ink" cx="80" cy="11.500" r="4" /><path className="vt-ink" d="M72.500 21.500a7.500 6 0 0 1 15 0z" />
      {[34, 80, 126].map((x, i) => (
        <g key={x} className="vt-slip" style={{ "--i": i }}>
          <rect className="vt-paper" x={x - 17} y="46" width="34" height="22" rx="4" />
          <rect className="vt-ink" x={x - 11} y="51" width="22" height="4.500" rx="1.500" />
          <rect className="vt-soft" x={x - 11} y="60" width="15" height="3" rx="1.500" />
        </g>
      ))}
    </>
  ),
};

export default function ViewTabs({ views, view, onPick }) {
  return (
    <div className="nw-views" role="group" aria-label="Choose what to see">
      {views.map((v) => (
        <button key={v.key} type="button" aria-pressed={view === v.key} style={{ "--sc": v.colour }} onClick={() => onPick(v.key)}>
          <span className="vt-art" aria-hidden="true"><svg viewBox="0 0 160 74" preserveAspectRatio="xMidYMid meet" focusable="false">{ART[v.key]}</svg></span>
          <span className="vt-words">
            <b>{v.title}</b>
            <span>{v.sub}</span>
            {v.count && <em>{v.count}</em>}
          </span>
        </button>
      ))}
    </div>
  );
}
