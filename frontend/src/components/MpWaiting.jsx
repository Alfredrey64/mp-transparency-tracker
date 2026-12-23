// What an MP's page shows until the whole profile is ready. It keeps the shape of the page to come (and of the page as it was first sent, scripts/prerender.mjs), so
// nothing changes colour or place on the way to the finished profile.
export default function MpWaiting() {
  return (
    <div className="mp-wait loading-page" role="status">
      <div className="mp-wait-top"><span className="mp-wait-ring" aria-hidden="true" /><span className="sr-only">Loading this MP’s record…</span></div>
    </div>
  );
}
