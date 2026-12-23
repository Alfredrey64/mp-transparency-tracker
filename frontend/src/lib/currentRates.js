import { getTax, headlineLine, todayIso, valueOn } from "./taxRates";

// Today's headline rates, from the site's tax history, so a picture that quotes them follows a change on its own.
const rate = (tax, key) => {
  const value = getTax(tax) ? valueOn(headlineLine(tax, key), todayIso()) : null;
  return value === null || value === undefined ? null : `${value}%`;
};

export function currentRates() {
  return { income: rate("income-tax", "incomeTax.basic"), ni: rate("national-insurance", "ni.employee"), vat: rate("vat", "vat.standard") };
}
