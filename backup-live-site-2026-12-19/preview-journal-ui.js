// Shared helpers for the journal pages (blog.js, post.js, home-blog.js).
export const esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function ukDate(iso, fallback) {
  if (!iso) return fallback || "";
  const d = new Date(iso);
  return isNaN(d) ? (fallback || "") : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
export const postHref = (slug) => "preview-post.html?slug=" + encodeURIComponent(slug);
export function cardHtml(p, headingLevel) {
  const h = headingLevel || 3;
  const meta = [p.dateISO || p.dateLabel ? '<time datetime="' + esc(p.dateISO) + '">' + esc(ukDate(p.dateISO, p.dateLabel)) + "</time>" : "",
    p.minutesToRead > 0 ? p.minutesToRead + " min read" : ""].filter(Boolean).join(" · ");
  return '<article class="post-card"><a href="' + postHref(p.slug) + '">' +
    (p.coverUrl ? '<img src="' + esc(p.coverUrl) + '" alt="' + esc(p.coverAlt) + '" loading="lazy" width="800" height="450">' : '<div class="post-card-noimg" aria-hidden="true"></div>') +
    '<div class="post-card-body">' + (meta ? '<p class="post-card-meta">' + meta + "</p>" : "") +
    "<h" + h + ">" + esc(p.title) + "</h" + h + ">" + (p.excerpt ? "<p>" + esc(p.excerpt) + "</p>" : "") +
    '<span class="case-link">Read the story <span aria-hidden="true">→</span></span></div></a></article>';
}