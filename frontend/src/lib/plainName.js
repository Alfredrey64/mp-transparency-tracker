// A name with its titles and a trailing "MP" taken off, in small letters, so that a name written one way meets the same name written another. Shared with the data scripts.
export const TITLE = /^((rt\.? hon\.?|right hon\.?|dr\.?|sir|dame|mr\.?|mrs\.?|ms\.?|miss|prof\.?|professor|rev\.?|reverend)\s+)+/i;
export const plainName = (n) => String(n ?? "").replace(/\s+MP$/i, "").replace(TITLE, "").replace(/\s+/g, " ").trim().toLowerCase();
