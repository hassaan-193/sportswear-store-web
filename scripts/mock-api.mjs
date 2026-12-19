// Stand-in for the Laravel API while it is unavailable: `npm run mock`, then `npm run dev` in another terminal.
// Serves sample data on http://127.0.0.1:8765 (override with PORT). Shapes follow src/lib/types.ts.
import http from "node:http";

const PORT = Number(process.env.PORT ?? 8765);
const IMG = [
  "/img/products/hoodie-patriots-front.jpg",
  "/img/products/basketball-navy-front.jpg",
  "/img/products/hockey-green-front.jpg",
  "/img/products/baseball-blue-front.jpg",
  "/img/products/football-purple-front.jpg",
  "/img/products/baseball-lime-front.jpg",
];
const NAMES = ["Patriots Hoodie", "Navy Basketball Jersey", "Green Hockey Jersey", "Blue Baseball Jersey", "Purple Football Jersey", "Lime Baseball Jersey"];

const cats = [
  { id: 1, slug: "hoodies", name: "Hoodies", blurb: "Heavyweight custom hoodies", image: IMG[0], count: 0, children: [{ id: 11, slug: "zip", name: "Zip", count: 0 }] },
  { id: 2, slug: "jerseys", name: "Jerseys", blurb: "Team kits made to order", image: IMG[1], count: 0, children: [] },
  { id: 3, slug: "gloves", name: "Gloves", blurb: null, image: null, count: 0, children: [] },
];
const products = Array.from({ length: 30 }, (_, i) => {
  const cat = cats[i % cats.length];
  return {
    id: i + 1, code: 1000 + i, slug: `product-${i + 1}`, name: `${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`,
    intro: "Custom made to your design, no minimum order.", category: cat.name, category_slug: cat.slug,
    images: [IMG[i % IMG.length], IMG[(i + 1) % IMG.length]],
  };
});
for (const c of cats) c.count = products.filter((p) => p.category_slug === c.slug).length;
cats[0].children[0].count = 3;

const contact = { email: "hello@example.com", whatsapp: "+92 300 0000000", phones: ["+92 300 0000000"], address: "Sialkot, Pakistan" };
const home = {
  brand: "Deeshawears", contact,
  usps: [{ key: "years", value: 10, suffix: "+", label: "years of experience" }, { key: "moq", value: 0, suffix: "", label: "No minimum order" }],
  resources: [], process: ["Design", "Pattern", "Cutting", "Sewing", "Finishing"].map((label, i) => ({ key: `s${i + 1}`, label })),
  featured: products.slice(0, 8),
};

const json = (res, body, status = 200) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const path = url.pathname.replace(/^\/api/, "");
    const q = url.searchParams;
    if (path === "/home") return json(res, home);
    if (path === "/categories") return json(res, { data: cats });
    if (path === "/contact") return json(res, contact);
    if (path === "/products") {
      const cat = q.get("category"), term = (q.get("q") ?? "").toLowerCase();
      const per = Number(q.get("per_page") ?? 24), page = Number(q.get("page") ?? 1);
      const list = products.filter((p) => (!cat || p.category_slug === cat || cats.some((c) => c.slug === p.category_slug && c.children.some((k) => k.slug === cat) && c.slug === p.category_slug)) && p.name.toLowerCase().includes(term));
      return json(res, { data: list.slice((page - 1) * per, page * per), meta: { total: list.length, page, last_page: Math.max(1, Math.ceil(list.length / per)) } });
    }
    const prod = path.match(/^\/products\/(.+)$/);
    if (prod) {
      const p = products.find((x) => x.slug === prod[1]);
      if (!p) return json(res, { message: "Not found" }, 404);
      return json(res, { ...p, details: "Heavyweight fleece, built to be worn hard.", quality: ["Pre-shrunk fabric", "Double-stitched seams"], tags: [], parent_slug: p.category_slug, parent_name: p.category, related: products.filter((x) => x.id !== p.id).slice(0, 4) });
    }
    if (path.startsWith("/posts/")) return json(res, { slug: "sample", title: "Sample post", excerpt: "Sample excerpt", cover: IMG[0], date: "2026-01-01", body: ["First paragraph.", "Second paragraph."], minutes: 3 });
    if (path === "/countries") return json(res, [{ name: "Germany", locales: ["de"] }, { name: "United States", locales: ["en"] }]);
    if (path === "/catalogues") return json(res, [{ key: "main", label: "Main catalogue", file: "/documents/gpsr.html" }]);
    if (path === "/selection") {
      const ids = (q.get("ids") ?? "").split(",").map(Number);
      return json(res, products.filter((p) => ids.includes(p.id)).map((p) => ({ id: p.id, name: p.name, intro: p.intro, category: p.category, url: `/product/${p.slug}`, photo: p.images[0], images: p.images })));
    }
    if (path === "/suggest") return json(res, products.filter((p) => p.name.toLowerCase().includes((q.get("q") ?? "").toLowerCase())).slice(0, 6));
    json(res, { message: "Not found" }, 404);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Mock API on http://127.0.0.1:${PORT}`));
