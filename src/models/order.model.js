import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

// Tạo đơn hàng trong một TRANSACTION: tất cả thành công hoặc rollback toàn bộ
export async function create({ customerName, phone, address, items, userId = null }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];

    for (const { productId, quantity } of items) {
      // FOR UPDATE khóa dòng sản phẩm tới khi commit, tránh 2 người mua vượt tồn kho
      const [rows] = await conn.query(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      const product = rows[0];
      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }

      // Tính tổng tiền theo giá gốc trong CSDL, không tin giá client gửi lên
      total += product.price * quantity;
      lines.push({ ...product, quantity });
    }

    // Lưu thông tin đơn hàng chính
    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total]
    );
    const orderId = result.insertId;

    // Lưu từng dòng chi tiết đơn hàng và trừ tồn kho tương ứng
    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderId, line.id, line.quantity, line.price]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [line.quantity, line.id]);
    }

    await conn.commit();
    return findById(orderId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Lấy thông tin đơn hàng kèm danh sách sản phẩm đã đặt
export async function findById(id) {
  const [orders] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders WHERE id = ?`,
    [id]
  );
  const order = orders[0];
  if (!order) return undefined;

  const [items] = await pool.query(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id]
  );
  return { ...order, items };
}