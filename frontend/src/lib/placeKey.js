// A constituency's name reduced to what two sources will agree on: small letters, no accents, "and" for "&", letters only. Shared with the map builder.
export const placeKey = (name) => String(name ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");
