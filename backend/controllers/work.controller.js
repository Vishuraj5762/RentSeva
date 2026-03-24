import Work from "../models/work.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import { io, startBiddingTimer } from "../index.js";

export const createWork = async (req, res) => {
  try {
    let { workTitle, description, mobile, date, time, city, address } = req.body;

    if (Array.isArray(address)) {
      address = address[0];
    }
    
    if (!address) {
      address = "";
    }

    if (!req.file) {
      return res.status(400).json({ message: "Media is required" });
    }

    const mediaUrl = await uploadOnCloudinary(req.file.path);

    const workData = {
      user: req.userId,
      workTitle: workTitle || "",
      description: description || "",
      mobile: mobile || "",
      date: date || new Date(),
      time: time || "",
      media: mediaUrl,
      city: city || "",
      address: address,  
      status: "pending",
      bids: [],
      assignedWorker: null,
      workerCompleted: false,
      userCompleted: false,
      winningBidAmount: null
    };

    const work = await Work.create(workData);
    
    io.to(work.city).emit("new-work", work);
    await startBiddingTimer(work);

    return res.status(201).json(work);

  } catch (error) {
    console.log(" CREATE WORK ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const getMyWorks = async (req, res) => {
  try {
    const works = await Work.find({ user: req.userId })
      .populate({
        path: "assignedWorker",
        populate: { path: "user" }
      })
      .populate("user")
      .sort({ createdAt: -1 });

    return res.status(200).json(works);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAllWorks = async (req, res) => {
  try {
    const works = await Work.find({
      $or: [
        { status: "pending" },
        { status: "active" }
      ]
    })
      .populate({
        path: "assignedWorker",
        populate: { path: "user" }
      })
      .populate("user")
      .sort({ createdAt: -1 });

    res.status(200).json(works);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markWorkerCompleted = async (req, res) => {
  try {
    const { workId } = req.params;
    
    const work = await Work.findById(workId);
    if (!work) {
      return res.status(404).json({ message: "Work not found" });
    }
    const worker = await Worker.findOne({ user: req.userId });
    if (!worker || work.assignedWorker.toString() !== worker._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    
    work.workerCompleted = true;
    await work.save();
    if (work.workerCompleted && work.userCompleted) {
      work.status = "completed";
      await work.save();
      io.to(work.city).emit("work-fully-completed", work);
    } else {
      io.to(work.city).emit("worker-completed", work);
    }
    
    res.status(200).json(work);
    
  } catch (error) {
    console.log("Error in markWorkerCompleted:", error);
    res.status(500).json({ message: error.message });
  }
};

export const markUserCompleted = async (req, res) => {
  try {
    const { workId } = req.params;
    
    const work = await Work.findById(workId);
    if (!work) {
      return res.status(404).json({ message: "Work not found" });
    }
    
    if (work.user.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    
    work.userCompleted = true;
    await work.save();
    if (work.workerCompleted && work.userCompleted) {
      work.status = "completed";
      await work.save();
      
      io.to(work.city).emit("work-fully-completed", work);
    } else {
      io.to(work.city).emit("user-completed", work);
    }
    
    res.status(200).json(work);
    
  } catch (error) {
    console.log("Error in markUserCompleted:", error);
    res.status(500).json({ message: error.message });
  }
};