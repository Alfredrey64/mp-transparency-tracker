// The government's posts and the opposition's, in one shape, from Parliament's Members API.

// Parliament writes "Mr", "Mrs" and the like into some names and not others; titles such as Dame, Sir and Baroness are part of the name and stay.
export const plainName = (name) => String(name ?? "").replace(/^(Mr|Mrs|Ms|Miss|Mx)\s+/, "").trim();

const day = (value) => (value ? String(value).slice(0, 10) : null);

export function frontBenchPosts(list) {
  return (list ?? [])
    .map((item) => item.value ?? item)
    .map((post) => ({
      id: post.id,
      title: String(post.name ?? "").trim(),
      order: post.order ?? 999,
      departments: (post.governmentDepartments ?? []).map((d) => ({ id: d.id, name: d.name })),
      holders: (post.postHolders ?? []).filter((h) => !h.endDate && h.member?.value).map((h) => {
        const m = h.member.value;
        return {
          id: m.id,
          name: plainName(m.nameDisplayAs),
          party: m.latestParty?.name ?? null,
          colour: m.latestParty?.backgroundColour ? `#${m.latestParty.backgroundColour}` : null,
          house: m.latestHouseMembership?.house === 2 ? "Lords" : "Commons",
          seat: m.latestHouseMembership?.house === 2 ? null : m.latestHouseMembership?.membershipFrom ?? null,
          since: day(h.startDate),
          image: m.thumbnailUrl ?? null,
        };
      }),
    }))
    .filter((post) => post.title && post.holders.length)
    .sort((a, b) => a.order - b.order);
}
