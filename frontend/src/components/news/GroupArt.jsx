/** @jsxImportSource react */
import "./groupart.css";

// The banner over each kind of outlet carries a row of line icons from that kind's world: a studio's, a news stand's, a researcher's desk, a campaign's.
// One weight of white line on glass tiles, set across whatever room is left between the words and the count; the last are dropped where there is less. Decoration only.
const SCENES = {
  broadcast: [
    "M12 3a3 3 0 0 0-3 3v5.5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7", // studio microphone
    "M4 7.5h16a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1ZM8 3l4 4.5L16 3M7 22h10", // television
    "M12 4v16M7.500 20.500h9M5 7h14M5 7l-2.800 6.500a2.800 2.800 0 0 0 5.600 0ZM19 7l-2.800 6.500a2.800 2.800 0 0 0 5.600 0Z", // level scales: the duty to be fair
    "M4 10h16a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM6 10l11-6M8.500 17.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM14 13.500h4M14 16.500h4", // radio
    "M12 11.500V21M8.500 21h7M12 11.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3ZM8.500 13.500a5 5 0 0 1 0-7M15.500 6.500a5 5 0 0 1 0 7M5.500 16a8.500 8.500 0 0 1 0-12M18.500 4a8.500 8.500 0 0 1 0 12", // mast
  ],
  papers: [
    "M4 5h13v13a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2ZM17 9h3v9a2 2 0 0 1-1 1.700M7 8.500h7M7 12h3v3.500H7zM12.500 12H14M12.500 15.500H14", // newspaper
    "M8 2.500h8a1.500 1.500 0 0 1 1.500 1.500v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500ZM9.500 7h5M9.500 10h5M9.500 13h3M11 18.500h2", // news on a phone
    "M4 20l1.200-4.500L16 4.700a2.100 2.100 0 0 1 3 3L8.500 18.800ZM14 6.700l3 3M13 20h7", // pen
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.500 12h17M12 3c2.400 2.400 3.600 5.400 3.600 9s-1.200 6.600-3.600 9c-2.400-2.400-3.600-5.400-3.600-9S9.600 5.400 12 3Z", // the web
    "M6 16.500V10a6 6 0 0 1 12 0v6.500l1.500 1.500h-15ZM10 20.500a2 2 0 0 0 4 0M12 4V2.500", // alert
    "M6 3h12v18l-6-4-6 4ZM9 7.500h6M9 11h6", // saved story
  ],
  specialist: [
    "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 20.500 20.500M7.800 10.500l2 2 3.500-3.800", // checking
    "M5 21h14M9 21V9.500h6V21M7.800 9.500 12 3l4.200 6.500ZM12 3V1.800M12 15a1.600 1.600 0 1 0 0-3.200 1.600 1.600 0 0 0 0 3.200Z", // the clock tower
    "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3v5h5M9 14.500l2.200 2.200 3.800-4", // a document passed
    "M4 20h16M7 20v-7M12 20V5M17 20v-10", // figures
    "M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM10 9.200a2 2 0 1 1 2.800 1.900c-.500.200-.800.600-.800 1.200M12 14.300v.100", // a question
  ],
  party: [
    "M4 10v4a1 1 0 0 0 1 1h2.500L16 19V5L7.500 9H5a1 1 0 0 0-1 1ZM19 9.500a3.500 3.500 0 0 1 0 5M7.500 15l1.200 5.500h2.500L10.500 16", // megaphone
    "M12 13.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9 12.500 7 21l3.200-1.400L12 22l1.800-2.400L17 21l-2-8.500", // rosette
    "M4 12h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM8 12V4h8v8M10 7.500l1.500 1.500L14.500 6M8 16.500h8", // ballot box
    "M5 3h14v11H5ZM12 14v7.500M8.500 7h7M8.500 10h4.500", // placard
    "M4 4h16v12h-9l-5 4.500V16H4ZM8 8.500h8M8 11.500h5", // having their say
  ],
};

export default function GroupArt({ group }) {
  return (
    <span className="ga" aria-hidden="true">
      {SCENES[group].map((d, i) => (
        <span key={d} className="ga-tile" style={{ "--i": i }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.400" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
        </span>
      ))}
    </span>
  );
}
