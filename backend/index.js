import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import Work from "./models/work.model.js";
import Worker from "./models/worker.model.js";
import User from "./models/user.model.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import shopRouter from "./routes/shop.routes.js";
import itemRouter from "./routes/item.routes.js";
import workRouter from "./routes/work.route.js";
import workerRouter from "./routes/worker.route.js";
import orderRouter from "./routes/order.route.js";
import deliveryBoyRouter from "./routes/deliveryBoy.route.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin:process.env.FRONTEND_URL,
    credentials: true,
  },
});

let bids = {};
let timers = {};

export const startBiddingTimer = async (work) => {
  const workId = work._id;
  if (timers[workId]) {
    return;
  }

  bids[workId] = [];

  timers[workId] = setTimeout(async () => {
    try {
      if (!bids[workId] || bids[workId].length === 0) {
        delete bids[workId];
        delete timers[workId];
        return;
      }

      const winner = bids[workId].reduce((min, curr) => {
        return curr.amount < min.amount ? curr : min;
      });
      let worker = await Worker.findOne({ user: winner.workerId });

      if (!worker) {
        const user = await User.findById(winner.workerId);
        if (!user) {
          delete bids[workId];
          delete timers[workId];
          return;
        }

        worker = await Worker.create({
          user: winner.workerId,
          fullName: user.fullName || "Worker",
          photo: "https://via.placeholder.com/150",
          aadharImage: "https://via.placeholder.com/150",
          city: work.city,
          isVerified: false,
        });

        console.log(`Auto-created worker profile:`);
      } else {
        console.log(`Worker found in database:`);
      }

      const formattedBids = bids[workId].map((bid) => ({
        workerId: bid.workerId,
        amount: bid.amount,
      }));

      const updatedWork = await Work.findByIdAndUpdate(
        workId,
        {
          status: "active",
          assignedWorker: worker._id,
          bids: formattedBids,
          winningBidAmount: winner.amount,
        },
        { new: true },
      )
        .populate({
          path: "assignedWorker",
          populate: { path: "user" },
        })
        .populate("user");
      io.to(updatedWork.city).emit("bid-ended", updatedWork);

      delete bids[workId];
      delete timers[workId];
    } catch (err) {
      delete bids[workId];
      delete timers[workId];
    }
  }, 60000);
};

io.on("connection", (socket) => {
  socket.on("join-city", (city) => {
    socket.join(city);
  });

  socket.on("join-city-room", (city) => {
    socket.join(`city_${city}`);
  });

  socket.on("join-delivery-boy", (deliveryBoyId) => {
    socket.join(`delivery_${deliveryBoyId}`);
  });

  socket.on("place-bid", async ({ workId, amount, workerId }) => {
    try {
      const work = await Work.findById(workId);
      if (!work) {
        socket.emit("bid-error", { message: "Work not found" });
        return;
      }

      if (work.status !== "pending") {
        socket.emit("bid-error", {
          message: "Bidding is closed for this work",
        });
        return;
      }

      if (!timers[workId]) {
        socket.emit("bid-error", { message: "Bidding time has expired" });
        return;
      }

      const existingBid = bids[workId]?.find((b) => b.workerId === workerId);
      if (existingBid) {
        socket.emit("bid-error", { message: "You have already placed a bid" });
        return;
      }

      if (!bids[workId]) bids[workId] = [];
      bids[workId].push({ workerId, amount });

      io.to(work.city).emit("bid-update", {
        workId,
        bids: bids[workId],
      });
    } catch (err) {
      socket.emit("bid-error", { message: "Error placing bid" });
    }
  });

  socket.on("disconnect", () => {
    console.log(`User Disconnected: ${socket.id}`);
  });
});

// MIDDLEWARE
app.use(
  cors({
    origin:process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// ROUTES
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/shop", shopRouter);
app.use("/api/item", itemRouter);
app.use("/api/work", workRouter);
app.use("/api/worker", workerRouter);
app.use("/api/order", orderRouter);
app.use("/api/delivery-boy", deliveryBoyRouter);

const port = process.env.PORT || 5000;
server.listen(port, () => {
  connectDb();
  console.log(`Server running on ${port}`);
});
