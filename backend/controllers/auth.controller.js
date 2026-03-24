import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import genToken from "../utils/token.js";
import { sendOtpMail } from "../utils/mail.js";

export const signUp = async (req, res) => {
  try {
    const { fullName, email, password, mobile, role } = req.body;
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        message: "User Already exist.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be atleast 6 character.",
      });
    }
    if (mobile.length < 10) {
      return res.status(400).json({
        message: "Mobile number must be atleast 10 digits.",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    user = await User.create({
      fullName,
      email,
      role,
      mobile,
      password: hashedPassword,
    });

    const token = await genToken(user._id);

    res.cookie("token", token, {
      secure: false /* http secure nahi hota hai , but abhi false rakh rahe hai devlopment ke time true kr denge */,
      sameSite: "strict",
      maxAge:
        7 *
        24 *
        60 *
        60 *
        1000 /* day*hr*min*sec*miliSec   cokkie expire day */,
      httpOnly: true,
    });

    return res.status(201).json(user);
  } catch (error) {
    return res.status(500).json(`signUp error ${error}`);
  }
};

export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "User does not exist.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "incorrect password",
      });
    }

    const token = await genToken(user._id);

    res.cookie("token", token, {
      secure: false /* http secure nahi hota hai , but abhi false rakh rahe hai devlopment ke time true kr denge */,
      sameSite: "strict",
      maxAge:
        7 *
        24 *
        60 *
        60 *
        1000 /* day*hr*min*sec*miliSec   cokkie expire day */,
      httpOnly: true,
    });

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "signin error" });
  }
};

export const signOut = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ message: "logOut successfully" });
  } catch (error) {
    return res.status(500).json(`signOut error ${error}`);
  }
};

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "user does not exist." });
    }
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    user.resetOtp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    user.isOtpVerified = false;
    await user.save();
    await sendOtpMail(email, otp);
    return res.status(200).json({ message: "otp send successfully" });
  } catch (error) {
    console.log("send otp error");
    console.log(error);
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.resetOtp != otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "invalid or Expired otp" });
    }
    user.resetOtp = undefined;
    user.isOtpVerified = true;
    user.otpExpires = undefined;
    user.save();
    return res.status(200).json({ message: "otp verify successfully" });
  } catch (error) {
    console.log(error);
    console.log("verify otp error");
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.isOtpVerified) {
      return res.status(400).json({ message: "Otp verification required" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.isOtpVerified = false;
    await user.save();
    return res.status(200).json({ message: "password reset successfully" });
  } catch (error) {
    console.log(error);
    console.log("reset password error");
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { fullName, email, mobile, role } = req.body;
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        fullName,
        email,
        mobile,
        role,
      });
    }

    const token = await genToken(user._id);

    res.cookie("token", token, {
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    });

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "google auth error" });
  }
};
