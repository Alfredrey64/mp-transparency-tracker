// Tile icons for the funding page's services that needed their own picture: a flashing police beacon, a fighter jet seen from above, and a road running away from you.
const base = { "aria-hidden": "true", focusable: "false", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

export function IconBeacon({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <rect x="4.5" y="17.5" width="15" height="3.2" rx="1.2" />
      <path d="M7 17.5v-4.2a5 5 0 0 1 10 0v4.2" />
      <path d="M12 8.6v4.6M9.5 13.2h5" />
      <path d="M12 2.8v1.8M4.6 6.2l1.3 1.2M19.4 6.2l-1.3 1.2M2.8 12.2h1.8M19.4 12.2h1.8" />
    </svg>
  );
}

export function IconJet({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M12 2.5c.9 1.7 1.3 4.2 1.4 6.4l7.6 4.9v2l-7.7-2.3-.3 4.4 2.1 1.6v1.4L12 20.1l-3.1 0.8v-1.4l2.1-1.6-.3-4.4L3 15.8v-2l7.6-4.9c.1-2.2.5-4.700 1.400-6.400Z" />
    </svg>
  );
}

export function IconRoad({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M8.6 3 3.6 21M15.4 3l5 18" />
      <path d="M12 4.2v3M12 10.2v3.2M12 16.4v3.4" />
    </svg>
  );
}

export function IconCoinStack({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <ellipse cx="12" cy="6.5" rx="6.5" ry="2.6" />
      <path d="M5.5 6.5v4.2c0 1.400 2.900 2.600 6.500 2.600s6.500-1.200 6.500-2.600V6.500" />
      <path d="M5.5 10.700v4.200c0 1.400 2.900 2.600 6.500 2.600s6.500-1.200 6.500-2.600v-4.200" />
      <path d="M5.5 14.900v2.600c0 1.400 2.900 2.600 6.500 2.600s6.500-1.200 6.500-2.600v-2.600" />
    </svg>
  );
}

export function IconScales({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M12 4v16M8 20h8M5 7.500h14" />
      <path d="M5 7.500 2.500 14h5zM19 7.500 16.500 14h5z" />
      <path d="M2.500 14a2.500 2 0 0 0 5 0M16.500 14a2.500 2 0 0 0 5 0" />
    </svg>
  );
}

export function IconHouse({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M3.500 11 12 4l8.500 7" />
      <path d="M5.500 10v9.500h13V10" />
      <path d="M10 19.500v-5h4v5" />
    </svg>
  );
}

export function IconCollege({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M3 9.500 12 4l9 5.500" />
      <path d="M5.500 10.500v6M9.800 10.500v6M14.200 10.500v6M18.500 10.500v6" />
      <path d="M3 19.500h18M3.800 17h16.400" />
    </svg>
  );
}

export function IconGlobe({ size = 17 }) {
  return (
    <svg {...base} width={size} height={size}>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M3.500 12h17" />
      <path d="M12 3.500c2.500 2.400 3.800 5.300 3.800 8.500s-1.300 6.100-3.800 8.500c-2.500-2.400-3.800-5.300-3.800-8.500S9.500 5.900 12 3.500z" />
    </svg>
  );
}
