const { Router } = require("express");
const router = Router();
const indexController = require("../controllers/indexController");

// Rota principal (página inicial)
router.get("/", indexController.getIndexPage);

module.exports = router;
