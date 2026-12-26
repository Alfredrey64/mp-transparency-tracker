// A small drawing for each rule of the Broadcasting Code. It takes the card's colour, and plays once as the card arrives.
const Figure = ({ x, y }) => <g transform={`translate(${x} ${y})`}><circle cy="-13" r="7" /><path d="M-11 8c0-8 5-12 11-12s11 4 11 12Z" /></g>;

const ART = {
  // a level beam with a voice on each side
  balance: <>
    <path className="ra-line" d="M160 22v58M132 82h56M84 30h152" />
    <circle cx="160" cy="28" r="6" className="ra-solid" />
    {[84, 236].map((x, i) => <g key={x} className="ra-sway" style={{ "--d": `${i * 0.15}s` }}>
      <path className="ra-thin" d={`M${x} 30l-24 30M${x} 30l24 30`} />
      <path className="ra-solid" d={`M${x - 30} 60h60a30 12 0 0 1-60 0Z`} />
      <path className="ra-paper" d={`M${x - 16} 41h32a6 6 0 0 1 6 6v4a6 6 0 0 1-6 6h-22l-9 6 2-7a6 6 0 0 1-9-5v-4a6 6 0 0 1 6-6Z`} />
      <path className="ra-thin" d={`M${x - 12} 49h24`} />
    </g>)}
  </>,
  // a script under a magnifying glass, ticked
  check: <>
    <path className="ra-paper" d="M96 14h82l18 18v60H96Z" />
    <path className="ra-thin" d="M110 34h52M110 48h70M110 62h44M110 76h60" />
    <g className="ra-pop">
      <circle cx="196" cy="56" r="26" className="ra-glass" />
      <path className="ra-line" d="M215 75l20 18M184 56l9 9 16-18" />
    </g>
  </>,
  // a news desk, and a rosette that may not sit at it
  desk: <>
    <g className="ra-solid"><Figure x={132} y={52} /></g>
    <path className="ra-paper" d="M84 58h96v30H84Z" />
    <path className="ra-line" d="M76 58h112M100 88v8M164 88v8" />
    <g className="ra-pop">
      <circle cx="234" cy="46" r="17" className="ra-paper" />
      <circle cx="234" cy="46" r="7" className="ra-solid" />
      <path className="ra-solid" d="M225 61l-7 24 9-4 6 8 3-27ZM243 61l7 24-9-4-6 8-3-27Z" />
      <circle cx="234" cy="50" r="36" className="ra-ban" />
      <path className="ra-ban" d="M209 25l50 50" />
    </g>
  </>,
  // the criticism, then the reply
  reply: <>
    <path className="ra-paper" d="M76 14h106a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10h-74l-20 14 4-14H76a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10Z" />
    <path className="ra-thin" d="M84 30h90M84 42h62" />
    <g className="ra-pop">
      <path className="ra-solid" d="M140 48h106a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10h-6l4 12-22-12h-82a10 10 0 0 1-10-10V58a10 10 0 0 1 10-10Z" />
      <path className="ra-light" d="M148 63h90M148 75h58" />
    </g>
  </>,
  // a ballot box with each side given its share
  ballot: <>
    <g className="ra-drop"><path className="ra-paper" d="M144 8h32v38h-32Z" /><path className="ra-thin" d="M151 24l6 6 11-12" /></g>
    <path className="ra-solid" d="M112 46h96v48h-96Z" />
    <path className="ra-slot" d="M140 47h40" />
    <g className="ra-pop">{[66, 254].map((x) => <g key={x}><path className="ra-line" d={`M${x} 92V44`} /><path className="ra-solid" d={`M${x} 44h${x < 160 ? 30 : -30}l${x < 160 ? -7 : 7} 10 ${x < 160 ? 7 : -7} 10h${x < 160 ? -30 : 30}Z`} /></g>)}</g>
  </>,
};

export default function RuleArt({ kind }) {
  return (
    <svg className="ra" viewBox="0 0 320 104" aria-hidden="true" focusable="false">
      {ART[kind]}
    </svg>
  );
}
