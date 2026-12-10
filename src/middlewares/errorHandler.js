// Xử lý khi không khớp bất kỳ route nào
export function notFound(req, res) {
  res.status(404).json({ message: `Không tìm thấy ${req.method} ${req.originalUrl}` });
}

// Middleware xử lý lỗi 4 tham số; Express 5 tự chuyển lỗi từ hàm async về đây
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Khóa ngoại không tồn tại (ví dụ categoryId không có trong bảng categories)
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ message: "Dữ liệu tham chiếu không tồn tại (ví dụ: sai categoryId)" });
  }
  // Bản ghi đang được bảng khác tham chiếu (ví dụ xóa sản phẩm đã có trong order_items)
  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({ message: "Không xóa được vì dữ liệu đang được sử dụng (ví dụ: đã có đơn hàng)" });
  }
  // Trùng dữ liệu UNIQUE
  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ message: "Dữ liệu bị trùng" });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Lỗi máy chủ, vui lòng thử lại sau" : err.message });
}