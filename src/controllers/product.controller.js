import { products, generateId } from "../data/products.js";

// GET /api/products?keyword=thun&category=Thời trang
export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  const kw = keyword.toLowerCase();
  const result = products.filter(
    (p) => p.name.toLowerCase().includes(kw) && (!category || p.category === category)
  );
  res.json(result);
}

// GET /api/products/:id
export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(product);
}

// POST /api/products
export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body;
  if (!name || typeof price !== "number" || price < 0 || !category) {
    return res.status(400).json({ message: "Thiếu name, category hoặc price không hợp lệ" });
  }
  const product = { id: generateId(), name, price, category, stock };
  products.push(product);
  res.status(201).json(product); // 201 Created
}

// PUT /api/products/:id (bổ sung kiểm tra dữ liệu giống create)
export function update(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  // Hợp nhất dữ liệu mới với sản phẩm hiện tại để kiểm tra đồng bộ
  const nextData = { ...products[index], ...req.body, id: products[index].id };
  if (
    !nextData.name ||
    typeof nextData.price !== "number" ||
    Number.isNaN(nextData.price) ||
    nextData.price < 0 ||
    !nextData.category ||
    typeof nextData.stock !== "number" ||
    Number.isNaN(nextData.stock) ||
    nextData.stock < 0
  ) {
    return res.status(400).json({ message: "Dữ liệu cập nhật hoặc price không hợp lệ" });
  }

  products[index] = nextData;
  res.json(products[index]);
}

// PATCH /api/products/:id/stock (chỉ cập nhật stock, trả 400 nếu thiếu hoặc âm)
export function updateStock(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  const { stock } = req.body;
  if (typeof stock !== "number" || Number.isNaN(stock) || stock < 0) {
    return res.status(400).json({ message: "stock phải là số không âm" });
  }

  products[index].stock = stock;
  res.json(products[index]);
}

// DELETE /api/products/:id
export function remove(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  products.splice(index, 1);
  res.status(204).end(); // 204 No Content
}