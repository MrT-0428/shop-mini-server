import express from "express";
import cors from "cors";
import { z } from "zod";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

// Bật thông báo lỗi kiểm tra dữ liệu bằng tiếng Việt
z.config(z.locales.vi());

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);

// Bắt 404 sau tất cả route và đặt errorHandler ở cuối cùng
app.use(notFound);
app.use(errorHandler);

export default app;