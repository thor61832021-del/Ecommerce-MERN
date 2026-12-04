import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import authRouter from "./routes/auth.routes.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import { ApiError } from "./utils/ApiError.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import categoryRouter from "./routes/category.routes.js";
import productRouter from "./routes/product.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import reviewRouter from "./routes/review.routes.js";
import userRouter from "./routes/user.routes.js";

const app = express();

// 1. Security & Logging Middlewares
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true, // Required later for HTTP-only JWT cookies
  })
);
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// 2. Body & Cookie Parsers (with payload limits to prevent DoS)
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Routes

// Auth routes
app.use("/api/v1/auth", authRouter);

// Category and product routes
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/products", productRouter);

// Cart and order routes
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter);

// Review routes
app.use("/api/v1/reviews", reviewRouter);

// User & Admin routes
app.use("/api/v1/users", userRouter);

// 3. Health Check Route
app.get("/api/v1/health", (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { status: "OK", timestamp: new Date().toISOString() }, "Server is healthy"));
});

// 4. 404 Catch-All for Undefined Routes
app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// 5. Global Error Handler (Must be the very last middleware)
app.use(errorHandler);

export default app;