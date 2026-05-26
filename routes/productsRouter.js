const { Router } = require("express");
const router = Router();
const productsController = require("../controllers/productsController");

// Rota principal (página inicial)
router.get("/", productsController.getProducts);
router.get("/add", productsController.getAddProducts);
router.post("/add", productsController.postAddProduct);
router.post("/:id/delete", productsController.deleteProduct);
router.get("/:id", productsController.getProductById);
router.get("/:id/edit", productsController.editProduct);
router.post("/:id/edit", productsController.updateProduct);

module.exports = router;
