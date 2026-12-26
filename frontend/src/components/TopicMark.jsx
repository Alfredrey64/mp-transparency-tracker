// The small drawing for each kind of change.
const PATHS = {
  pay: "M17 6.5C16 4.9 14.6 4 12.8 4 10.5 4 9 5.7 9 8.2V14c0 2.7-.9 4.7-2.5 6H18M6 12.5h9",
  benefits: "M3 12a9 9 0 0 1 18 0H3Zm9 0v6a2 2 0 0 0 4 0",
  tax: "M5 19 19 5M7.5 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm9 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  bills: "M13 2 4.5 13.5H11L10 22l9-12h-6.5L13 2Z",
  work: "M3 8.5h18v11H3zM8.5 8.500V5h7v3.5M3 13h18",
  renting: "M3.5 11 12 4l8.500 7M6 9.500V20h12V9.500M10 20v-5h4v5",
  voting: "M4 12h16v8H4zM8 12V4h8v8M10 8l1.500 1.500L14.500 7",
};

export default function TopicMark({ topic, size = 20 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[topic]} />
    </svg>
  );
}
