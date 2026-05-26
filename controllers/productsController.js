//controllers/productsController.js

const db = require("../db/queries");

async function getProducts(req, res, next) {
  const searchTerm = req.query.searched || null;
  const products = await db.getallProducts(searchTerm);

  const convertedProducts = products.map((product) => {
    // ALTURA: inches → feet'inches
    const totalInches = Number(product.altura);
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);

    return {
      ...product,
      altura: `${feet}'${inches}`,
      largura: Number(product.largura).toFixed(2),
      espessura: Number(product.espessura).toFixed(2),
    };
  });

  // console.log(convertedProducts);

  res.render("products/index", {
    title: "Produtos",
    products: convertedProducts,
  });
}

async function getProductById(req, res, next) {
  const { id } = req.params;
  const product = await db.getProductById(id);

  if (!product) {
    return res.status(404).send("Product not found");
  }

  // Convert measurements
  const totalInches = Number(product.altura);
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);

  const convertedProduct = {
    ...product,
    altura: `${feet}'${inches}"`,
    largura: Number(product.largura).toFixed(2),
    espessura: Number(product.espessura).toFixed(2),
  };
  console.log(convertedProduct);

  res.render("products/details", {
    title: "Produto",
    product: convertedProduct,
  });
}

async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    await db.deleteProductById(id);
    res.redirect("/products");
  } catch (err) {
    next(err);
  }
}

async function editProduct(req, res, next) {
  const { id } = req.params;
  const product = await db.getProductById(id);
  if (!product) {
    return res.status(404).send("Product not found");
  }
  const allTags = await db.getAllTags();
  res.render("products/edit", { product, allTags });
}

async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const product = await db.getProductById(id);
    if (!product) {
      return res.status(404).send("Product not found");
    }

    const {
      nome,
      preco,
      volume,
      altura,
      largura,
      espessura,
      quantidade,
      imagem_url,
      tagsExisting,
      newTags,
    } = req.body;

    await db.updateProductById(id, {
      nome,
      preco: Number(preco),
      volume: Number(volume),
      altura: Number(altura),
      largura: Number(largura),
      espessura: Number(espessura),
      quantidade: Number(quantidade),
      imagem_url,
    });

    const existingList = Array.isArray(tagsExisting)
      ? tagsExisting
      : tagsExisting
      ? [tagsExisting]
      : [];
    const newList = (newTags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const tagList = [...existingList, ...newList];
    await db.setProductTags(id, tagList);

    res.redirect(`/products/${id}`);
  } catch (err) {
    next(err);
  }
}

async function getAddProducts(req, res, next) {
  try {
    const marcas = await db.getAllMarcas();
    const tipos = await db.getAllTipos();
    const allTags = await db.getAllTags();
    res.render("products/add", { marcas, tipos, allTags });
  } catch (err) {
    next(err);
  }
}

async function postAddProduct(req, res, next) {
  try {
    const {
      nome,
      preco,
      volume,
      altura,
      largura,
      espessura,
      quantidade,
      imagem_url,
      marca_id,
      tipo_id,
      tagsExisting,
      newTags,
    } = req.body;

    const newProduct = await db.createProduct({
      nome,
      preco: Number(preco),
      volume: Number(volume),
      altura: Number(altura),
      largura: Number(largura),
      espessura: Number(espessura),
      quantidade: Number(quantidade),
      imagem_url,
      marca_id: Number(marca_id),
      tipo_id: Number(tipo_id),
      tags,
    });

    const existingList = Array.isArray(tagsExisting)
      ? tagsExisting
      : tagsExisting
      ? [tagsExisting]
      : [];
    const newList = (newTags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const tagList = [...existingList, ...newList];
    await db.setProductTags(newProduct.id, tagList);

    res.redirect(`/products/${newProduct.id}`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProductById,
  getProducts,
  getAddProducts,
  postAddProduct,
  deleteProduct,
  editProduct,
  updateProduct,
};
