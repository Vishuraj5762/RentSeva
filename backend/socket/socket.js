import Work from "./models/work.model.js";
import Worker from "./models/worker.model.js";

let bids = {};
let timers = {};

io.on("connection", (socket) => {

  socket.on("join-city", (city) => {
    socket.join(city);
  });

  socket.on("place-bid", async ({ workId, amount, workerId }) => {
    if (!bids[workId]) bids[workId] = [];

    bids[workId].push({ workerId, amount });

    const work = await Work.findById(workId);

    io.to(work.city).emit("bid-update", {
      workId,
      bids: bids[workId]
    });
  });

  socket.on("start-bidding", (work) => {
    const workId = work._id;

    if (timers[workId]) return;

    bids[workId] = [];

    timers[workId] = setTimeout(async () => {
      try {
        if (!bids[workId] || bids[workId].length === 0) return;

        const winner = bids[workId].reduce((min, curr) =>
          curr.amount < min.amount ? curr : min
        );

        const worker = await Worker.findOne({ user: winner.workerId });

        const updatedWork = await Work.findByIdAndUpdate(
          workId,
          {
            status: "active",
            assignedWorker: worker._id,
            bids: bids[workId]
          },
          { new: true }
        )
          .populate({
            path: "assignedWorker",
            populate: { path: "user" }
          })
          .populate("user");

        io.to(updatedWork.city).emit("bid-ended", updatedWork);

        delete bids[workId];
        delete timers[workId];

      } catch (err) {
        console.log("BID ERROR:", err);
      }
    }, 60000);
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});