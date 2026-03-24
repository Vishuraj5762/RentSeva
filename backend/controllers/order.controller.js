import Order from "../models/order.model.js";
import Shop from "../models/shop.model.js";
import { io } from "../index.js";

export const createOrder = async (req, res) => {
  try {
    const {
      items,
      subtotal,
      deliveryCharge,
      tax,
      totalAmount,
      deliveryAddress,
      deliveryDate,
      paymentMethod,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items in order" });
    }

    const firstItem = items[0];
    const shop = await Shop.findOne({ items: firstItem.id }).populate("owner");

    let deliveryCity = "";
    if (deliveryAddress) {
      const addressParts = deliveryAddress.split(",");
      if (addressParts.length >= 2) {
        deliveryCity = addressParts[addressParts.length - 2].trim();
      } else {
        deliveryCity = deliveryAddress.trim();
      }
    }

    const order = await Order.create({
      user: req.userId,
      owner: shop?.owner?._id,
      shop: shop?._id,
      items: items.map((item) => ({
        itemId: item.id,
        name: item.name,
        image: item.image,
        quantity: item.quantity,
        price: item.price,
        rentType: item.rentType || "buy",
      })),
      subtotal,
      deliveryCharge,
      tax,
      totalAmount,
      deliveryAddress,
      deliveryCity,
      deliveryDate,
      paymentMethod,
      paymentStatus: "completed",
      orderStatus: "pending",
    });

    io.to(`city_${deliveryCity}`).emit("new-order", order);

    return res.status(201).json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate("items.itemId");

    return res.status(200).json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({
      _id: orderId,
      user: req.userId,
    }).populate("items.itemId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ _id: orderId, user: req.userId });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (
      order.orderStatus !== "processing" &&
      order.orderStatus !== "confirmed"
    ) {
      return res.status(400).json({ message: "Order cannot be cancelled" });
    }

    order.orderStatus = "cancelled";
    await order.save();

    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
