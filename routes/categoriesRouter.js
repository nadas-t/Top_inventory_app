const { Router } = require("express");
const router = Router();
const categoriesController = require("../controllers/categoriesController");

// Rota principal (página inicial)
router.get("/", categoriesController.getCategoriesPage);

module.exports = router;
