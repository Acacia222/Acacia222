// Journal listing: posts are read live from Wix Blog (manage them in the Wix dashboard → Blog).
import { createBlogFeedStore } from "/js/wix/blog-feed-store.js";
import { cardHtml, esc } from "./preview-journal-ui.js";

const grid = document.getElementById("post-grid");
const status = document.getElementById("blog-status");
const more = document.getElementById("load-more");
const filters = document.getElementById("blog-filters");
const feed = createBlogFeedStore({ pageSize: 9 });

filters.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-cat]");
  if (b) feed.setActiveCategoryId(b.dataset.cat || null);
});
more.addEventListener("click", () => feed.loadMore().catch(() => {}));

function render(s) {
  const cats = (s.categories || []).filter((c) => c.postCount > 0);
  filters.hidden = cats.length < 2;
  if (!filters.hidden) {
    const btn = (id, label) => {
      const active = (s.activeCategoryId || "") === id;
      return '<button type="button" class="filter' + (active ? " active" : "") + '" data-cat="' + esc(id) + '" aria-pressed="' + active + '">' + esc(label) + "</button>";
    };
    filters.innerHTML = btn("", "All posts") + cats.map((c) => btn(c.id, c.label)).join("");
  }
  if (s.posts === null) { status.textContent = "Loading posts…"; return; }
  if (s.error) status.textContent = "Sorry, the journal couldn’t load just now. Please try again later.";
  else if (!s.posts.length) status.textContent = "No posts yet. Check back soon.";
  else status.textContent = "Showing " + s.posts.length + (s.posts.length === 1 ? " post" : " posts");
  grid.innerHTML = s.posts.map((p) => cardHtml(p, 3)).join("");
  more.hidden = !s.hasMore;
  more.disabled = s.loadingMore;
}
feed.subscribe(render);
render(feed.getState());
feed.start();