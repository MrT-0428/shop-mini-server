// Middleware kiểm tra dữ liệu đầu vào bằng schema zod (source: "body" | "query" | "params")
export const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    return res.status(400).json({
      message: "Dữ liệu không hợp lệ",
      errors: result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    });
  }

  // Express 5 không cho gán đè req.query trực tiếp nên lưu kết quả đã chuẩn hóa vào req.valid
  req.valid = { ...req.valid, [source]: result.data };
  next();
};