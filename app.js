const express = require("express");
const path = require("node:path");
const app = express();

// Importar as rotas
const productsRouter = require("./routes/productsRouter");
const categoriesRouter = require("./routes/categoriesRouter");
const indexRouter = require("./routes/indexRouter");

// 1. Configurar o EJS (View Engine)
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// 2. Middlewares essenciais
app.use(express.urlencoded({ extended: true })); // Para ler dados de formulários (POST)
app.use(express.static(path.join(__dirname, "public"))); // Para ficheiros CSS/Imagens

// 3. Definir as Rotas
const sitemapHandler = require("./routes/sitemapRouter");

app.get("/sitemap.xml", sitemapHandler);

app.use("/", indexRouter);
app.use("/products", productsRouter);
app.use("/categories", categoriesRouter);

// 4. Tratamento de Erros (Opcional, mas recomendado pelo Odin)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Algo correu mal no servidor!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor a correr na porta ${PORT}`);
});
