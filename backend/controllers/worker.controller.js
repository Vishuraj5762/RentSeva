import Worker from "../models/worker.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";

export const createWorkerProfile = async (req, res) => {
  try {
    const { fullName, city } = req.body;

    if (!req.files?.photo || !req.files?.aadhar) {
      return res.status(400).json({ message: "All files required" });
    }

    const photoUrl = await uploadOnCloudinary(req.files.photo[0].path);
    const aadharUrl = await uploadOnCloudinary(req.files.aadhar[0].path);

    const worker = await Worker.create({
      user: req.userId,
      fullName,
      photo: photoUrl,
      aadharImage: aadharUrl,
      city: city || ""
    });

    res.status(201).json(worker);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyWorkerProfile = async (req, res) => {
  try {
    const worker = await Worker.findOne({ user: req.userId })
      .populate("completedWorks");

    res.status(200).json(worker);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};