import { z } from "zod";

// Các trạng thái hợp lệ khớp với cột status của bảng orders
const ORDER_STATUS = ["pending", "confirmed", "shipping", "done", "cancelled"];

// Quy tắc kiểm tra dữ liệu đầu vào khi tạo đơn hàng
export const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự").max(100),
  phone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại gồm 10 số, bắt đầu bằng 0"),
  address: z.string().trim().min(5, "Địa chỉ quá ngắn").max(255),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1, "Số lượng tối thiểu là 1").max(99),
      })
    )
    .min(1, "Giỏ hàng đang trống"),
});

// Kiểm tra query ?status=... khi lấy danh sách đơn hàng
export const orderQuerySchema = z.object({
  status: z.enum(ORDER_STATUS).optional(),
});

// Kiểm tra body { status } khi cập nhật trạng thái đơn hàng
export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS, { error: "Trạng thái đơn hàng không hợp lệ" }),
});