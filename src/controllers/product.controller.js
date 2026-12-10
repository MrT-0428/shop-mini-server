import * as Product from "../models/product.model.js";
import { HttpError } from "../utils/HttpError.js";

// GET /api/products
export async function getAll(req, res) {
  res.json(await Product.findAll(req.valid.query));
}

// GET /api/products/:id
export async function getById(req, res) {
  const product = await Product.findById(req.valid.params.id);
  if (!product) throw new HttpError(404, "Không tìm thấy sản phẩm");
  res.json(product);
}

// POST /api/products
export async function create(req, res) {
  const product = await Product.create(req.valid.body);
  res.status(201).json(product);
}

// PUT /api/products/:id
export async function update(req, res) {
  const product = await Product.update(req.valid.params.id, req.valid.body);
  if (!product) throw new HttpError(404, "Không tìm thấy sản phẩm");
  res.json(product);
}

// DELETE /api/products/:id
export async function remove(req, res) {
  const deleted = await Product.remove(req.valid.params.id);
  if (!deleted) throw new HttpError(404, "Không tìm thấy sản phẩm");
  res.status(204).end();
}