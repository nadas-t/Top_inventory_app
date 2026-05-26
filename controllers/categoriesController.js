//controllers/categoriesController.js

const db = require("../db/queries");

async function getCategoriesPage(req, res, next) {
  try {
    res.render("categories/index");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategoriesPage,
};
