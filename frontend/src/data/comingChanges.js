// Dated changes to pay, benefits, tax, bills, work and renting, for "What changes for you". Nothing official publishes one list, so these were read on
// 26 December 2026 from the pages linked on each line; the weekly content check asks for a re-read when due (scripts/hand-kept.mjs). The minimum wage
// comes from data/payWork.json and polling days from the council list, so neither is typed here. An entry moves to "already changed" by itself once its date passes.
import { CAP_NOW, SOURCES as ENERGY_SOURCES } from "./energy.js";

const GOV = "https://www.gov.uk";
const WORK = `${GOV}/government/publications/implementing-the-plan-to-make-work-pay-and-employment-rights-act/plan-to-make-work-pay-and-employment-rights-act-timeline-update`;
const DWP = `${GOV}/government/publications/benefit-and-pension-rates-2027-to-2028/proposed-benefit-and-pension-rates-2027-to-2028`;
const FINANCE = `${GOV}/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/budget-2026-overview-of-tax-legislation-and-rates-ootlar`;

export const TOPICS = {
  pay: { label: "Pay", colour: "#1F7A4D" },
  benefits: { label: "Benefits and pensions", colour: "#5B46A8" },
  tax: { label: "Tax and saving", colour: "#9A6B12" },
  bills: { label: "Household bills", colour: "#C2611C" },
  work: { label: "Rights at work", colour: "#1E4FB8" },
  renting: { label: "Renting", colour: "#A8327A" },
  voting: { label: "Voting", colour: "#0E7C7B" },
};

const capDate = () => new Date(`${CAP_NOW.from} 12:00 UTC`).toISOString().slice(0, 10);
const pounds = (n) => `£${n.toLocaleString("en-GB")}`;

export const CHANGES = [
  { id: "energy-cap", date: capDate(), topic: "bills", title: `Energy price cap goes ${CAP_NOW.value >= CAP_NOW.previous ? "up" : "down"}`, line: `The cap for a typical household ${CAP_NOW.value >= CAP_NOW.previous ? "rises" : "falls"} by ${Math.abs(CAP_NOW.pct)}%. It limits what you pay per unit, so using more still costs more.`, who: "Homes on a standard energy tariff in Great Britain", from: pounds(CAP_NOW.previous), to: pounds(CAP_NOW.value), unit: "a year, typical use", measure: "Yearly bill for typical use", source: ["Ofgem", ENERGY_SOURCES.capNews.url] },
  { id: "unfair-dismissal", date: "2027-01-01", topic: "work", title: "Protection from unfair dismissal comes sooner", line: "You can bring a claim after six months in a job, for dismissals from this date.", who: "Employees", from: "2 years", to: "6 months", unit: "in the job first", measure: "Time in a job before you can claim", source: ["Government timetable", WORK] },
  { id: "energy-payment", date: "2027-01-04", topic: "bills", title: "£100 Household Energy Payment starts", line: "A one-off payment, usually automatic. Your council will ask for bank details if it does not hold them.", who: "Homes in England in council tax bands A to D", bands: "AD", to: "£100", unit: "once", measure: "A one-off payment", source: ["GOV.UK factsheet", `${GOV}/government/news/100-household-energy-payment-factsheet`] },
  { id: "gagging", date: "2027-01-31", topic: "work", title: "Gagging clauses lose their force on harassment", line: "An agreement with your employer can no longer stop you speaking about workplace harassment or discrimination.", who: "Workers", source: ["Government timetable", WORK] },
  { id: "landlord-register", date: "2027-03-14", topic: "renting", title: "First deadline to register a rented home", line: "Private landlords in the West Midlands must have registered by this date. Other regions have their own deadlines, the last being the South West on 14 November 2027.", who: "Private landlords in England", source: ["GOV.UK guidance", `${GOV}/guidance/register-your-rental-property-service-guidance-for-landlords`] },
  { id: "bereavement", date: "2027-04-01", when: "April 2027", topic: "work", title: "Right to bereavement leave", line: "Time off after a death, including after losing a pregnancy.", who: "Employees", source: ["Government timetable", WORK] },
  { id: "state-pension", date: "2027-04-06", when: "April 2027", topic: "benefits", title: "State Pension goes up", line: "The full new State Pension. This is the government's proposed rate, which Parliament still has to approve.", who: "People who get the new State Pension", from: "£241.30", to: "£250.70", unit: "a week", measure: "Full new State Pension, each week", source: ["Department for Work and Pensions", DWP] },
  { id: "universal-credit", date: "2027-04-06", when: "April 2027", topic: "benefits", title: "Universal Credit goes up", line: "The standard allowance for a single person aged 25 or over. This is the proposed rate.", who: "People on Universal Credit", from: "£424.90", to: "£443.21", unit: "a month", measure: "Each month, single and 25 or over", source: ["Department for Work and Pensions", DWP] },
  { id: "savings-tax", date: "2027-04-06", topic: "tax", title: "Tax on savings and rental income rises", line: "Two points more on interest and on income from property. Savings allowances and ISAs are separate.", who: "People taxed on savings interest or rent", from: "20%", to: "22%", unit: "basic rate", measure: "Basic rate of tax", source: ["HM Revenue and Customs", `${GOV}/government/publications/income-tax-changes-to-tax-rates-for-property-savings-and-dividend-income`] },
  { id: "cash-isa", date: "2027-04-06", topic: "tax", title: "Less can go into a cash ISA", line: "The yearly limit for cash falls for anyone under 65.", who: "Savers under 65", to: "£12,000", unit: "cash a year", measure: "Yearly cash ISA limit, under 65", source: ["GOV.UK", `${GOV}/government/publications/reduction-in-the-cash-individual-savings-account-isa-limit`] },
  { id: "pensions-iht", date: "2027-04-06", topic: "tax", title: "Unused pensions count for inheritance tax", line: "Most pension money left when someone dies is added to their estate.", who: "People leaving pension savings, and those who inherit them", source: ["HM Revenue and Customs", `${GOV}/government/publications/inheritance-tax-unused-pension-funds-and-death-benefits`] },
  { id: "digital-tax", date: "2027-04-06", topic: "tax", title: "Digital tax records for more sole traders", line: "Keep records in software and send updates to HMRC if your income from self-employment and property was over £30,000 in 2025 to 2026.", who: "Sole traders and landlords", source: ["GOV.UK guidance", `${GOV}/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax`] },
  { id: "electricity-vat", date: "2027-07-01", topic: "bills", title: "VAT returns on electricity", line: "The temporary 0% rate ends on 30 June.", who: "Homes paying for electricity in Great Britain", from: "0%", to: "5%", unit: "VAT", measure: "VAT on electricity", source: ["Budget 2026", FINANCE] },
  { id: "fuel-duty", date: "2027-07-01", topic: "bills", title: "The 5p fuel duty cut ends", line: "Duty goes back to its level before the cut, then rises with inflation, so petrol and diesel cost more.", who: "Drivers", source: ["Budget 2026", FINANCE] },
  { id: "pregnancy", date: "2027-10-01", when: "October 2027", topic: "work", title: "Stronger protection in pregnancy", line: "Tighter limits on dismissing pregnant women and new mothers, with changes to flexible working in the same month.", who: "Employees", source: ["Government timetable", WORK] },
];
