// Home page: the three latest journal posts, read live from Wix Blog. Hidden when there are none.
import { fetchPosts } from "/js/wix/posts.js";
import { cardHtml } from "./journal-ui.js";

const section = document.getElementById("journal");
fetchPosts({ limit: 3 }).then((page) => {
  const posts = (page && page.posts) || [];
  if (!posts.length) return;
  document.getElementById("journal-grid").innerHTML = posts.map((p) => cardHtml(p, 3)).join("");
  section.hidden = false;
}).catch(() => {});
