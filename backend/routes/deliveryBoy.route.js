import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    createDeliveryBoyProfile,
    getMyDeliveryProfile,
    getAvailableOrders,
    acceptOrder,
    markOrderDelivered,
    getMyOrders,
    getWalletBalance,
    withdrawMoney
} from "../controllers/deliveryBoy.controller.js";

const deliveryBoyRouter = express.Router();

deliveryBoyRouter.post("/create-profile", isAuth, createDeliveryBoyProfile);
deliveryBoyRouter.get("/my-profile", isAuth, getMyDeliveryProfile);
deliveryBoyRouter.get("/available-orders", isAuth, getAvailableOrders);
deliveryBoyRouter.post("/accept-order/:orderId", isAuth, acceptOrder);
deliveryBoyRouter.put("/deliver-order/:orderId", isAuth, markOrderDelivered);
deliveryBoyRouter.get("/my-orders", isAuth, getMyOrders);
deliveryBoyRouter.get("/wallet", isAuth, getWalletBalance);
deliveryBoyRouter.post("/withdraw", isAuth, withdrawMoney);

export default deliveryBoyRouter;