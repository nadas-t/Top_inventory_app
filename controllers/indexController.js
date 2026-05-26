// controllers/indexController.js
async function getIndexPage(req, res) {
  res.render("index", { title: "Página Inicial" });
}

module.exports = { getIndexPage };
