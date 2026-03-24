import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shop"
    },
    items: [
        {
            itemId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Item"
            },
            name: String,
            image: String,
            quantity: Number,
            price: Number,
            rentType: {
                type: String,
                enum: ["buy", "rentPerDay", "rentPerWeek", "rentPerMonth"],
                default: "buy"
            }
        }
    ],
    subtotal: {
        type: Number,
        required: true
    },
    deliveryCharge: {
        type: Number,
        default: 0
    },
    tax: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    deliveryAddress: {
        type: String,
        required: true
    },
    deliveryCity: {  
        type: String,
        required: true
    },
    deliveryDate: {
        type: Date,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ["wallet", "card", "paypal", "cod"],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "completed", "failed"],
        default: "pending"
    },
    orderStatus: {
        type: String,
        enum: ["pending", "accepted", "picked_up", "out_for_delivery", "delivered", "cancelled"],
        default: "pending"
    },
    assignedDeliveryBoy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DeliveryBoy"
    },
    deliveryBoyAcceptedAt: {
        type: Date
    },
    deliveredAt: {
        type: Date
    },
    orderDate: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);
export default Order;