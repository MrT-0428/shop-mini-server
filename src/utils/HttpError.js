// Lỗi kèm status HTTP để errorHandler bắt và trả JSON chuẩn
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}