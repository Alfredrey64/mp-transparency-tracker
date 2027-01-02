// The picture, if there is a checked one, of a person named in a lobbying firm's box (data/lobbyPeople.json). The name and the firm must both match.
import file from "../data/lobbyPeople.json";

const PARLIAMENT = "UK Parliament, Open Parliament Licence";

export function lobbyPerson(firm, person) {
  const hit = file.people.find((p) => p.firms.includes(firm) && p.names.includes(person));
  if (!hit) return null;
  return hit.member
    ? { photo: `https://members-api.parliament.uk/api/Members/${hit.member}/Thumbnail`, credit: PARLIAMENT, page: `https://members.parliament.uk/member/${hit.member}/contact` }
    : { photo: hit.photo, credit: hit.credit, page: hit.page };
}

export const personInitials = (name) => {
  const words = name.replace(/^(Lord|Lady|Dame|Sir|Baroness|Baron|Mr|Mrs|Ms|Miss|Dr|Professor)\s+/i, "").split(/\s+/).filter((w) => /^\p{L}/u.test(w));
  return [words[0], words.length > 1 ? words.at(-1) : null].filter(Boolean).map((w) => w[0].toUpperCase()).join("");
};
