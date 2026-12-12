// tidyText.js
//
// Small repairs to text copied from official sources, used by the collectors so a source's typing slip does not reach a page.

// "Horley West , Salfords" becomes "Horley West, Salfords". Only a space before punctuation that ends a word is taken out, so ".NET" and "x .5" are left alone.
export const tidyPunctuation = (text) => String(text ?? "").replace(/ +([.,;:])(?=\s|$)/g, "$1");
