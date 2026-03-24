// models/worker.model.js
import mongoose from "mongoose";

const workerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  fullName: String, 

  photo: {
    type: String,
    required: true
  },

  aadharImage: {
    type: String,
    required: true
  },

  isVerified: {
    type: Boolean,
    default: false
  },

  city: String,

  completedWorks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Work"
  }]

}, { timestamps: true });

const Worker = mongoose.model("Worker", workerSchema);
export default Worker;