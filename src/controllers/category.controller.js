import * as Category from "../models/category.model.js";

// GET /api/categories
export async function getAll(req, res) {
  res.json(await Category.findAll());
}