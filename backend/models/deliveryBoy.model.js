import mongoose from "mongoose";

const deliveryBoySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    fullName: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    walletBalance: {
        type: Number,
        default: 0
    },
    completedDeliveries: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 5
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    vehicleType: {
        type: String,
        enum: ["bike", "scooter", "cycle", "car"],
        default: "bike"
    },
    vehicleNumber: {
        type: String
    }
}, { timestamps: true });

const DeliveryBoy = mongoose.model("DeliveryBoy", deliveryBoySchema);
export default DeliveryBoy;