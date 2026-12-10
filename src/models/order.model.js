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

// Lấy danh sách đơn hàng (tùy chọn lọc theo status)
export async function findAll({ status } = {}) {
  const params = [];
  let sql = `
    SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
           total, status, created_at AS createdAt
    FROM orders
  `;

  if (status) {
    sql += " WHERE status = ?";
    params.push(status);
  }

  sql += " ORDER BY id DESC";
  const [rows] = await pool.query(sql, params);
  return rows;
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

// Đổi trạng thái đơn hàng; nếu chuyển sang cancelled thì hoàn tồn kho trong transaction
export async function updateStatus(id, nextStatus) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Khóa bản ghi đơn hàng để đọc trạng thái hiện tại an toàn
    const [rows] = await conn.query(
      "SELECT id, status FROM orders WHERE id = ? FOR UPDATE",
      [id]
    );
    const order = rows[0];
    if (!order) {
      throw new HttpError(404, "Không tìm thấy đơn hàng");
    }

    // Nếu đơn đã cancelled mà lại đổi sang trạng thái khác thì chặn để tránh lệch tồn kho
    if (order.status === "cancelled" && nextStatus !== "cancelled") {
      throw new HttpError(409, "Đơn hàng đã hủy, không thể chuyển sang trạng thái khác");
    }

    // Chỉ cộng lại tồn kho khi chuyển sang cancelled lần đầu tiên
    if (nextStatus === "cancelled" && order.status !== "cancelled") {
      const [items] = await conn.query(
        "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
        [id]
      );
      for (const item of items) {
        await conn.query(
          "UPDATE products SET stock = stock + ? WHERE id = ?",
          [item.quantity, item.product_id]
        );
      }
    }

    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [nextStatus, id]);

    await conn.commit();
    return findById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}