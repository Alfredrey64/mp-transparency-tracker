// The longer profiles on the In the news page (data/newsDossiers). They are sizeable and only wanted once a box is opened, so each file is fetched when first asked
// for and kept.
const LOADERS = {
  person: () => import("../data/newsDossiers/people.js"),
  owner: () => import("../data/newsDossiers/owners.js"),
  outlet: () => import("../data/newsDossiers/outlets.js"),
  register: () => import("../data/companyRegister.json"),
};
const loaded = {};
const waiting = {};

export const loadedDossiers = (kind) => loaded[kind];

export function loadDossiers(kind) {
  waiting[kind] ??= LOADERS[kind]().then((m) => (loaded[kind] = m.default)).catch((error) => { delete waiting[kind]; throw error; });
  return waiting[kind];
}

export const preloadDossiers = () => Object.keys(LOADERS).forEach((kind) => loadDossiers(kind).catch(() => {}));
