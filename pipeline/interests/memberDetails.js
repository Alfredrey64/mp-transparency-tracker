// What is saved about an MP beside their interests: their biography line, office contact details and government post (fetch-interests.js).
import { rankOf } from "../../frontend/src/lib/cabinetRank.js";

// The post to show for someone who may hold more than one at once: the most senior that has not ended, or null if they hold none.
export function currentPost(posts) {
  const open = posts.filter((p) => p.endDate === null && p.name).sort((a, b) => rankOf(a.name) - rankOf(b.name));
  if (open.length === 0) return null;
  return { role: open[0].name, startDate: open[0].startDate ? open[0].startDate.slice(0, 10) : null };
}

// The columns to write. Each value is undefined when Parliament could not be asked, and that column is then left as it is; null means there is none.
export function savedDetails(biography, contact, post) {
  return {
    ...(biography === undefined ? null : { biography }),
    ...(contact === undefined ? null : { parliamentary_address: contact?.address ?? null, parliamentary_phone: contact?.phone ?? null, parliamentary_email: contact?.email ?? null }),
    ...(post === undefined ? null : { cabinet_role: post?.role ?? null, cabinet_role_start_date: post?.startDate ?? null }),
  };
}
