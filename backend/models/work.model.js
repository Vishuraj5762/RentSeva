import mongoose from "mongoose";

const workSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  workTitle: {
    type: String,
    required: true
  },

  description: {
    type: String
  },

  media: {
    type: String,
    required: true
  },

  mobile: {
    type: String,
    required: true
  },

  date: {
    type: Date,
    required: true
  },

  time: {
    type: String,
    required: true
  },

  city: {
    type: String
  },

  address: {  
    type: mongoose.Schema.Types.Mixed,
    default: ""
  },

  status: {
    type: String,
    enum: ["pending", "active", "completed"],
    default: "pending"
  },
  
  bids: [
    {
      workerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      amount: Number
    }
  ],

  assignedWorker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Worker"
  },
  
  winningBidAmount: {
    type: Number,
    default: null
  },
  workerCompleted: {
    type: Boolean,
    default: false
  },
  
  userCompleted: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

const Work = mongoose.model("Work", workSchema);
export default Work;