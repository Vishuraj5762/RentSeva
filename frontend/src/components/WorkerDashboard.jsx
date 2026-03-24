import React, { useEffect, useState } from "react";
import { socket } from "../utils/socket";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";

const WorkerDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentCity, userData } = useSelector((state) => state.user);

  const [works, setWorks] = useState([]);
  const [bids, setBids] = useState({});
  const [amounts, setAmounts] = useState({});
  const [timers, setTimers] = useState({});

  useEffect(() => {
    const fetchWorks = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/work/all`, {
          withCredentials: true,
        });

        const filteredWorks = res.data.filter((work) => {
          if (work.status === "pending") return true;
          if (
            work.status === "active" &&
            work.assignedWorker?.user?._id === userData?._id
          )
            return true;
          return false;
        });

        setWorks(filteredWorks);

        const newTimers = {};
        filteredWorks.forEach((work) => {
          if (work.status === "pending") {
            const createdAt = new Date(work.createdAt);
            const now = new Date();
            const elapsed = Math.floor((now - createdAt) / 1000);
            const remaining = Math.max(0, 60 - elapsed);
            if (remaining > 0) {
              newTimers[work._id] = remaining;
            }
          }
        });
        setTimers(newTimers);
      } catch (err) {
        console.log(err);
      }
    };

    if (userData?._id) {
      fetchWorks();
    }
  }, [userData]);

  const canMarkDone = (work) => {
    if (!work.date || !work.time) return false;
    const workDateTime = new Date(`${work.date}T${work.time}`);
    const now = new Date();
    return workDateTime < now;
  };

  const markWorkDone = async (workId) => {
    try {
      const res = await axios.put(
        `${serverUrl}/api/work/${workId}/worker-complete`,
        {},
        { withCredentials: true },
      );

      setWorks((prev) => prev.map((w) => (w._id === workId ? res.data : w)));

      alert("Work marked as completed! Waiting for user confirmation.");
    } catch (err) {
      console.log(err);
      alert("Error marking work as done");
    }
  };

  useEffect(() => {
    if (!currentCity) return;

    socket.emit("join-city", currentCity);

    socket.on("new-work", (work) => {
      if (work.status === "pending") {
        setWorks((prev) => [work, ...prev]);
        setTimers((prev) => ({ ...prev, [work._id]: 60 }));
      }
    });

    socket.on("bid-update", ({ workId, bids: updatedBids }) => {
      setBids((prev) => ({ ...prev, [workId]: updatedBids }));

      setWorks((prevWorks) =>
        prevWorks.map((work) =>
          work._id === workId ? { ...work, bids: updatedBids } : work,
        ),
      );
    });

    socket.on("bid-ended", (updatedWork) => {
      const isWinner = updatedWork.assignedWorker?.user?._id === userData?._id;

      if (isWinner) {
        setWorks((prev) => {
          const filtered = prev.filter((w) => w._id !== updatedWork._id);
          return [updatedWork, ...filtered];
        });

        setTimeout(() => {
          alert(
            ` CONGRATULATIONS! \n\n` +
              `You won the work: ${updatedWork.workTitle}\n` +
              `Your Winning Bid: ₹${updatedWork.winningBidAmount || "N/A"}\n\n` +
              ` Location: ${updatedWork.address || updatedWork.city}\n` +
              ` Client: ${updatedWork.user?.fullName}\n` +
              `Contact: ${updatedWork.user?.mobile}`,
          );
        }, 100);
      } else {
        setWorks((prev) => prev.filter((w) => w._id !== updatedWork._id));
      }

      setTimers((prev) => {
        const newTimers = { ...prev };
        delete newTimers[updatedWork._id];
        return newTimers;
      });

      setBids((prev) => {
        const newBids = { ...prev };
        delete newBids[updatedWork._id];
        return newBids;
      });
    });

    socket.on("user-completed", (updatedWork) => {
      setWorks((prev) =>
        prev.map((w) => (w._id === updatedWork._id ? updatedWork : w)),
      );
      // alert(" User has confirmed work completion! Please confirm to complete.");
    });

    socket.on("work-fully-completed", (updatedWork) => {
      setWorks((prev) =>
        prev.map((w) => (w._id === updatedWork._id ? updatedWork : w)),
      );
      // alert("Work completed! Thank you for your service.");
    });

    socket.on("bid-error", ({ message }) => {
      alert(message);
    });

    return () => {
      socket.off("new-work");
      socket.off("bid-update");
      socket.off("bid-ended");
      socket.off("user-completed");
      socket.off("work-fully-completed");
      socket.off("bid-error");
    };
  }, [currentCity, userData]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const updated = { ...prev };
        let changed = false;

        Object.keys(updated).forEach((id) => {
          if (updated[id] > 0) {
            updated[id] -= 1;
            changed = true;
          }
          if (updated[id] === 0) {
            delete updated[id];
            changed = true;
          }
        });

        return changed ? updated : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const placeBid = (workId) => {
    const amount = amounts[workId];
    if (!amount) return alert("Please enter amount");
    if (amount <= 0) return alert("Amount must be greater than 0");

    const work = works.find((w) => w._id === workId);
    if (!work || work.status !== "pending") {
      return alert("Bidding is closed for this work");
    }

    if (!timers[workId] || timers[workId] <= 0) {
      return alert("Bidding time has expired");
    }

    console.log(
      `Placing bid: workId=${workId}, amount=${amount}, workerId=${userData?._id}`,
    );

    socket.emit("place-bid", {
      workId,
      amount: Number(amount),
      workerId: userData?._id,
    });

    setAmounts((prev) => ({ ...prev, [workId]: "" }));
  };

  const handleLogout = async () => {
    await axios.get(`${serverUrl}/api/auth/signout`, {
      withCredentials: true,
    });
    dispatch(setUserData(null));
    navigate("/signin");
  };

  const getWorkBids = (workId) => {
    if (bids[workId] && bids[workId].length > 0) {
      return bids[workId];
    }
    const work = works.find((w) => w._id === workId);
    return work?.bids || [];
  };

  const getLowestBid = (workId) => {
    const workBids = getWorkBids(workId);
    if (workBids.length === 0) return null;
    const lowest = Math.min(...workBids.map((b) => b.amount));
    return lowest;
  };

  const getSortedBids = (workId) => {
    const workBids = getWorkBids(workId);
    return [...workBids].sort((a, b) => a.amount - b.amount);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex justify-between items-center bg-white px-4 py-3 shadow">
        <h1 className="text-xl font-bold text-[#ff4d2d]">Worker Dashboard</h1>
        <div className="flex items-center gap-3">
          <p className="text-gray-600">{userData?.fullName}</p>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="p-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {works.map((work) => {
          const workBids = getWorkBids(work._id);
          const lowestBid = getLowestBid(work._id);
          const sortedBids = getSortedBids(work._id);
          const userBid = workBids.find((b) => b.workerId === userData?._id);
          const isTimerActive = timers[work._id] > 0;
          const showDoneButton =
            work.status === "active" &&
            canMarkDone(work) &&
            !work.workerCompleted;

          return (
            <div key={work._id} className="bg-white p-4 rounded-xl shadow">
              {work.media && (
                <img
                  src={work.media}
                  alt={work.workTitle}
                  className="h-40 w-full object-cover rounded"
                />
              )}

              <h2 className="font-bold mt-2 text-lg">{work.workTitle}</h2>
              <p className="text-sm text-gray-600 mt-1">{work.description}</p>

              <div className="text-xs mt-2 text-blue-600">
                {work.user?.fullName} <br />
                {work.user?.mobile}
              </div>

              <div className="text-xs mt-2 text-green-600">
                Location: {work.address || work.city}
              </div>

              <div className="text-xs mt-2 text-gray-500">
                {new Date(work.date).toDateString()} <br />
                {work.time}
              </div>

              {work.status === "pending" && isTimerActive && (
                <div className="mt-2">
                  <p className="text-red-500 font-bold text-center bg-red-50 p-1 rounded">
                    Time Left: {timers[work._id]}s
                  </p>
                </div>
              )}

              {work.status === "pending" && workBids.length > 0 && (
                <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                  <p className="text-xs text-yellow-700 font-bold mb-1">
                    All Bids ({workBids.length}):
                  </p>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {sortedBids.map((bid, idx) => (
                      <div
                        key={idx}
                        className="text-xs flex justify-between items-center"
                      >
                        <span
                          className={
                            bid.workerId === userData?._id
                              ? "font-bold text-blue-600"
                              : "text-gray-600"
                          }
                        >
                          {bid.workerId === userData?._id
                            ? "You"
                            : `Worker ${idx + 1}`}
                        </span>
                        <span className="font-semibold">₹{bid.amount}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-1 font-semibold">
                    Lowest Bid: ₹{lowestBid}
                  </p>
                  {userBid && (
                    <p className="text-xs text-blue-600 font-semibold mt-1">
                      Your Bid: ₹{userBid.amount}
                    </p>
                  )}
                </div>
              )}

              {work.status === "pending" && isTimerActive && (
                <div className="flex gap-2 mt-3">
                  <input
                    type="number"
                    placeholder="Enter amount ₹"
                    value={amounts[work._id] || ""}
                    onChange={(e) =>
                      setAmounts((prev) => ({
                        ...prev,
                        [work._id]: e.target.value,
                      }))
                    }
                    className="border p-2 rounded w-full text-sm"
                  />
                  <button
                    onClick={() => placeBid(work._id)}
                    className="bg-blue-500 text-white px-4 rounded"
                  >
                    Bid
                  </button>
                </div>
              )}

              {work.status === "active" && (
                <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
                  <p className="text-green-700 font-bold text-sm">
                    You won this work!
                  </p>
                  <p className="text-green-600 text-xs mt-1">
                    Your Winning Bid: ₹{work.winningBidAmount || "N/A"}
                  </p>
                  <p className="text-green-600 text-xs">
                    Client: {work.user?.fullName}
                  </p>
                  <p className="text-green-600 text-xs">
                    Contact: {work.user?.mobile}
                  </p>
                  <p className="text-green-600 text-xs">
                    Address: {work.address || work.city}
                  </p>
                </div>
              )}

              {showDoneButton && (
                <button
                  onClick={() => markWorkDone(work._id)}
                  className="mt-3 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
                >
                  Mark Work as Done
                </button>
              )}

              {work.status === "active" && (
                <div className="mt-2 text-xs">
                  {work.workerCompleted && (
                    <p className="text-green-600">
                      {" "}
                      You have completed this work
                    </p>
                  )}
                  {work.userCompleted && !work.workerCompleted && (
                    <p className="text-yellow-600">
                      {" "}
                      User has confirmed, waiting for your confirmation
                    </p>
                  )}
                  {work.workerCompleted &&
                    work.userCompleted &&
                    work.status === "completed" && (
                      <p className="text-green-600 font-bold">
                        Work Completed Successfully!
                      </p>
                    )}
                </div>
              )}

              <div className="mt-2">
                <span
                  className={`px-2 py-1 rounded text-xs text-white 
                  ${work.status === "pending" && (isTimerActive ? "bg-yellow-500" : "bg-gray-500")}
                  ${work.status === "active" && "bg-blue-500"}
                  ${work.status === "completed" && "bg-green-500"}
                `}
                >
                  {work.status === "pending"
                    ? isTimerActive
                      ? "Bidding Open"
                      : "Bidding Closed"
                    : work.status === "active"
                      ? "Active - Work in Progress"
                      : "Completed ✓"}
                </span>
              </div>
            </div>
          );
        })}

        {works.length === 0 && (
          <div className="col-span-full text-center py-10">
            <p className="text-gray-500">No works available in your city</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerDashboard;
