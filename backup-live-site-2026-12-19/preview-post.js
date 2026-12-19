// One journal post, read live from Wix Blog by its slug (post.html?slug=...).
import { createPostStore } from "/js/wix/post-store.js";
import { cardHtml, esc, ukDate } from "./preview-journal-ui.js";

const slug = new URLSearchParams(location.search).get("slug") || "";
const $ = (id) => document.getElementById(id);
const store = createPostStore({ slug, engagement: false });

function setMeta(name, value, attr) {
  const el = document.querySelector("meta[" + (attr || "name") + '="' + name + '"]');
  if (el && value) el.setAttribute("content", value);
}

function render(s) {
  if (!slug || s.notFound) {
    $("post-status").innerHTML = 'We couldn’t find that post. <a class="under-link" href="preview-blog.html">See all journal posts →</a>';
    $("post-content").hidden = true;
    return;
  }
  if (!s.post) { $("post-status").textContent = s.error ? "Sorry, this post couldn’t load just now." : "Loading…"; return; }
  const p = s.post;
  $("post-status").hidden = true;
  $("post-content").hidden = false;
  document.title = (p.seoTitle || p.title) + " | Acacia Green Spaces CIC";
  setMeta("description", p.seoDescription || p.excerpt);
  setMeta("og:title", p.seoTitle || p.title, "property");
  setMeta("og:description", p.seoDescription || p.excerpt, "property");
  if (p.coverUrl) setMeta("og:image", p.coverUrl, "property");
  $("post-cats").textContent = (s.categories || []).map((c) => c.label).join(" · ") || "Journal";
  $("post-title").textContent = p.title;
  $("post-meta").innerHTML = [p.authorName ? "By " + esc(p.authorName) : "",
    p.dateISO || p.dateLabel ? '<time datetime="' + esc(p.dateISO) + '">' + esc(ukDate(p.dateISO, p.dateLabel)) + "</time>" : "",
    p.minutesToRead > 0 ? p.minutesToRead + " min read" : ""].filter(Boolean).join(" · ");
  $("post-cover").hidden = !p.coverUrl;
  if (p.coverUrl) { $("post-cover-img").src = p.coverUrl; $("post-cover-img").alt = p.coverAlt || ""; }
  const body = $("post-body");
  if (p.bodyHtml) body.innerHTML = p.bodyHtml;
  else body.replaceChildren(...(p.paragraphs || []).map((t) => { const el = document.createElement("p"); el.textContent = t; return el; }));
  $("post-tags").textContent = (s.tags || []).length ? "Tagged: " + s.tags.map((t) => t.label).join(", ") : "";
  const rel = s.related || [];
  $("related").hidden = !rel.length;
  $("related-grid").innerHTML = rel.slice(0, 3).map((r) => cardHtml(r, 3)).join("");
}
store.subscribe(render);
render(store.getState());
store.start();