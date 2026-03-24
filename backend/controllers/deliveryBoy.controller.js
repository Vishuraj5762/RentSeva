import DeliveryBoy from "../models/deliveryBoy.model.js";
import Order from "../models/order.model.js";
import { io } from "../index.js";

export const createDeliveryBoyProfile = async (req, res) => {
  try {
    const { fullName, phone, city, vehicleType, vehicleNumber } = req.body;

    let deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });

    if (deliveryBoy) {
      return res.status(400).json({ message: "Profile already exists" });
    }

    deliveryBoy = await DeliveryBoy.create({
      user: req.userId,
      fullName,
      phone,
      city,
      vehicleType,
      vehicleNumber,
      isActive: true,
    });

    res.status(201).json(deliveryBoy);
  } catch (error) {
    console.log("Create delivery boy error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getMyDeliveryProfile = async (req, res) => {
  try {
    const deliveryBoy = await DeliveryBoy.findOne({
      user: req.userId,
    }).populate("user", "fullName email mobile");

    if (!deliveryBoy) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json(deliveryBoy);
  } catch (error) {
    console.log("Get delivery profile error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getAvailableOrders = async (req, res) => {
  try {
    const deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });

    if (!deliveryBoy) {
      return res
        .status(404)
        .json({ message: "Delivery boy profile not found" });
    }

    const orders = await Order.find({
      orderStatus: "pending",
      deliveryCity: { $regex: new RegExp(`^${deliveryBoy.city}$`, "i") },
      assignedDeliveryBoy: null,
    })
      .populate("user", "fullName mobile")
      .populate("owner", "fullName mobile")
      .populate("shop", "name address phone")
      .sort({ createdAt: 1 });

    console.log(
      `Found ${orders.length} orders for delivery boy in ${deliveryBoy.city}`,
    );
    res.status(200).json(orders);
  } catch (error) {
    console.log("Get available orders error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const acceptOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    console.log(`Accepting order: ${orderId}`);

    const deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });
    if (!deliveryBoy) {
      console.log("❌ Delivery boy not found");
      return res.status(404).json({ message: "Delivery boy not found" });
    }

    console.log(
      `Delivery boy: ${deliveryBoy.fullName}, City: ${deliveryBoy.city}`,
    );

    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        orderStatus: "pending",
        assignedDeliveryBoy: null,
        deliveryCity: { $regex: new RegExp(`^${deliveryBoy.city}$`, "i") },
      },
      {
        $set: {
          assignedDeliveryBoy: deliveryBoy._id,
          orderStatus: "accepted",
          deliveryBoyAcceptedAt: new Date(),
        },
      },
      { new: true },
    )
      .populate("user", "fullName mobile")
      .populate("owner", "fullName mobile")
      .populate("shop", "name address phone");

    if (!order) {
      console.log(" Order already accepted or not available");
      return res
        .status(400)
        .json({
          message: "Order already accepted or not available in your city",
        });
    }

    console.log(`Order accepted by ${deliveryBoy.fullName}: ${order._id}`);

    io.to(`city_${deliveryBoy.city}`).emit("order-taken", { orderId });

    io.to(`delivery_${deliveryBoy._id}`).emit("order-accepted", order);

    res.status(200).json(order);
  } catch (error) {
    console.log("Accept order error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const markOrderDelivered = async (req, res) => {
  try {
    const { orderId } = req.params;
    console.log(` Marking order as delivered: ${orderId}`);

    const deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });
    if (!deliveryBoy) {
      console.log(" Delivery boy not found");
      return res.status(404).json({ message: "Delivery boy not found" });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        assignedDeliveryBoy: deliveryBoy._id,
        orderStatus: "accepted",
      },
      {
        $set: {
          orderStatus: "delivered",
          deliveredAt: new Date(),
        },
      },
      { new: true },
    )
      .populate("user", "fullName mobile")
      .populate("owner", "fullName mobile")
      .populate("shop", "name address phone");

    if (!order) {
      console.log(" Order not found or not assigned to this delivery boy");
      return res
        .status(404)
        .json({ message: "Order not found or not assigned to you" });
    }

    const deliveryCharge = order.deliveryCharge || 40;

    const updatedDeliveryBoy = await DeliveryBoy.findByIdAndUpdate(
      deliveryBoy._id,
      {
        $inc: {
          walletBalance: deliveryCharge,
          totalEarnings: deliveryCharge,
          completedDeliveries: 1,
        },
      },
      { new: true },
    );

    console.log(
      ` Order delivered! ₹${deliveryCharge} added to ${updatedDeliveryBoy.fullName}'s wallet`,
    );
    console.log(`New wallet balance: ₹${updatedDeliveryBoy.walletBalance}`);

    io.to(`user_${order.user._id}`).emit("order-delivered", order);
    if (order.owner) {
      io.to(`owner_${order.owner._id}`).emit("order-delivered", order);
    }

    res.status(200).json({
      message: "Order delivered successfully",
      walletBalance: updatedDeliveryBoy.walletBalance,
      earnedAmount: deliveryCharge,
      completedDeliveries: updatedDeliveryBoy.completedDeliveries,
      order,
    });
  } catch (error) {
    console.log("Mark order delivered error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });

    if (!deliveryBoy) {
      return res.status(404).json({ message: "Delivery boy not found" });
    }

    const orders = await Order.find({ assignedDeliveryBoy: deliveryBoy._id })
      .populate("user", "fullName mobile")
      .populate("owner", "fullName mobile")
      .populate("shop", "name address phone")
      .sort({ createdAt: -1 });

    console.log(
      `Found ${orders.length} orders for delivery boy ${deliveryBoy.fullName}`,
    );
    res.status(200).json(orders);
  } catch (error) {
    console.log("Get my orders error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getWalletBalance = async (req, res) => {
  try {
    const deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });

    if (!deliveryBoy) {
      return res.status(404).json({ message: "Delivery boy not found" });
    }

    res.status(200).json({
      walletBalance: deliveryBoy.walletBalance,
      totalEarnings: deliveryBoy.totalEarnings,
      completedDeliveries: deliveryBoy.completedDeliveries,
    });
  } catch (error) {
    console.log("Get wallet error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const withdrawMoney = async (req, res) => {
  try {
    const { amount } = req.body;

    const deliveryBoy = await DeliveryBoy.findOne({ user: req.userId });

    if (!deliveryBoy) {
      return res.status(404).json({ message: "Delivery boy not found" });
    }

    if (deliveryBoy.walletBalance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    deliveryBoy.walletBalance -= amount;
    await deliveryBoy.save();

    res.status(200).json({
      message: `Rs${amount} withdrawn successfully`,
      walletBalance: deliveryBoy.walletBalance,
    });
  } catch (error) {
    console.log("Withdraw error:", error);
    res.status(500).json({ message: error.message });
  }
};
