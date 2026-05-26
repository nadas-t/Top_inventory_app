const queries = require("../db/queries");

module.exports = async function sitemapHandler(req, res) {
  try {
    const products = await queries.getallProducts();
    const host = `${req.protocol}://${req.get("host")}`;

    const urls = ["/", "/products", "/categories"];

    const productUrls = (products || []).map((p) => `/products/${p.id}`);

    const allUrls = urls.concat(productUrls);

    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      allUrls
        .map((u) => `  <url>\n    <loc>${host}${u}</loc>\n  </url>`)
        .join("\n") +
      `\n</urlset>`;

    res.header("Content-Type", "application/xml");
    // cache for 1 hour
    res.header("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (err) {
    console.error("Error generating sitemap:", err);
    res.status(500).send("");
  }
};
