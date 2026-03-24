import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { createOrder, getMyOrders, getOrderById, cancelOrder } from "../controllers/order.controller.js";

const orderRouter = express.Router();

orderRouter.post("/create", isAuth, createOrder);
orderRouter.get("/my", isAuth, getMyOrders);
orderRouter.get("/:orderId", isAuth, getOrderById);
orderRouter.put("/:orderId/cancel", isAuth, cancelOrder);

export default orderRouter;