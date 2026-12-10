import pool from "../config/db.js";

// Lấy danh sách danh mục sắp xếp theo tên
export async function findAll() {
  const [rows] = await pool.query("SELECT id, name FROM categories ORDER BY name");
  return rows;
}