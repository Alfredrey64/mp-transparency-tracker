// The three parts a calendar page shows for an ISO date: "January", "1" and "Friday".
const format = (date, options) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

export const dateParts = (date) => ({ month: format(date, { month: "long" }), day: String(Number(date.slice(8))), week: format(date, { weekday: "long" }) });
