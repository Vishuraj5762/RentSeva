import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setWorks } from "../redux/workSlice";
import { IoMdArrowBack } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { socket } from "../utils/socket";

const WorkDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { works } = useSelector((state) => state.work);
  const { currentCity, currentAddress, userData } = useSelector(
    (state) => state.user,
  );

  const worksRef = useRef([]);

  useEffect(() => {
    worksRef.current = works;
  }, [works]);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    workTitle: "",
    description: "",
    mobile: "",
    date: "",
    time: "",
    address: "",
  });
  const [file, setFile] = useState(null);

  const fetchWorks = async () => {
    try {
      const res = await axios.get(`${serverUrl}/api/work/my`, {
        withCredentials: true,
      });
      dispatch(setWorks(res.data));
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchWorks();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      formData.append(key, form[key]);
    });

    formData.append("city", currentCity);
    formData.append("address", form.address || currentAddress || "");

    if (file) {
      formData.append("media", file);
    }

    try {
      await axios.post(`${serverUrl}/api/work/create`, formData, {
        withCredentials: true,
      });

      alert("Work Created Successfully! ");
      setShowForm(false);
      setForm({
        workTitle: "",
        description: "",
        mobile: "",
        date: "",
        time: "",
        address: "",
      });
      setFile(null);
      fetchWorks();
    } catch (err) {
      console.log(err);
      alert("Error creating work");
    }
  };

  const canMarkDone = (work) => {
    const workDateTime = new Date(`${work.date}T${work.time}`);
    const now = new Date();
    return workDateTime < now;
  };

  const markWorkDone = async (workId) => {
    try {
      const res = await axios.put(
        `${serverUrl}/api/work/${workId}/user-complete`,
        {},
        { withCredentials: true },
      );

      const updatedWorks = worksRef.current.map((w) =>
        w._id === workId ? res.data : w,
      );
      dispatch(setWorks(updatedWorks));

      alert("Work marked as completed! Waiting for worker confirmation.");
    } catch (err) {
      console.log(err);
      alert("Error marking work as done");
    }
  };

  useEffect(() => {
    if (!currentCity) return;

    socket.emit("join-city", currentCity);

    socket.on("bid-update", ({ workId, bids }) => {
      const updated = worksRef.current.map((w) =>
        w._id === workId ? { ...w, bids } : w,
      );
      dispatch(setWorks(updated));
    });

    socket.on("bid-ended", (updatedWork) => {
      const updated = worksRef.current.map((w) =>
        w._id === updatedWork._id ? updatedWork : w,
      );
      dispatch(setWorks(updated));

      if (updatedWork.user?._id === userData?._id) {
        alert(
          ` Your work "${updatedWork.workTitle}" has been assigned!\n\n` +
            ` Worker: ${updatedWork.assignedWorker?.fullName}\n` +
            ` Contact: ${updatedWork.assignedWorker?.user?.mobile}\n` +
            ` Winning Bid: ₹${updatedWork.winningBidAmount || "N/A"}`,
        );
      }
    });

    socket.on("worker-completed", (updatedWork) => {
      const updated = worksRef.current.map((w) =>
        w._id === updatedWork._id ? updatedWork : w,
      );
      dispatch(setWorks(updated));
      alert(" Worker has marked the work as done! Please confirm to complete.");
    });

    socket.on("work-fully-completed", (updatedWork) => {
      const updated = worksRef.current.map((w) =>
        w._id === updatedWork._id ? updatedWork : w,
      );
      dispatch(setWorks(updated));
      alert(" Work completed! Thank you for using our service.");
    });

    return () => {
      socket.off("bid-update");
      socket.off("bid-ended");
      socket.off("worker-completed");
      socket.off("work-fully-completed");
    };
  }, [currentCity, userData]);

  return (
    <div className="min-h-screen p-4 bg-gray-50">
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2 items-center">
          <button onClick={() => navigate("/")} className="pt-1">
            <IoMdArrowBack size={24} color="red" />
          </button>
          <h1 className="text-xl font-bold">My Works</h1>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#ff4d2d] text-white px-4 py-2 rounded-lg hover:bg-[#ff3d1a] transition"
        >
          {showForm ? "Close" : "+ Add New Work"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 rounded-xl shadow mb-6 flex flex-col gap-3 max-w-md mx-auto"
        >
          <input
            name="workTitle"
            placeholder="Work Title"
            value={form.workTitle}
            onChange={handleChange}
            required
            className="border border-amber-500 p-2 rounded"
          />

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            className="border border-amber-500 p-2 rounded"
          />

          <input
            className="border border-amber-500 p-2 rounded"
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />

          <input
            name="mobile"
            placeholder="Mobile Number"
            value={form.mobile}
            onChange={handleChange}
            required
            className="border border-amber-500 p-2 rounded"
          />

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
            className="border border-amber-500 p-2 rounded"
          />

          <input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
            required
            className="border border-amber-500 p-2 rounded"
          />

          <input
            name="address"
            placeholder="Full Address"
            value={form.address}
            onChange={handleChange}
            className="border border-amber-500 p-2 rounded"
          />

          <button className="bg-[#ff4d2d] text-white py-2 rounded">
            Submit Work
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {Array.isArray(works) &&
          works.map((work) => {
            const showDoneButton =
              work.status === "active" &&
              canMarkDone(work) &&
              !work.userCompleted;

            return (
              <div key={work._id} className="bg-white p-4 rounded-xl shadow">
                {work.media && (
                  <img
                    src={work.media}
                    alt={work.workTitle}
                    className="w-full h-40 object-cover rounded mb-2"
                  />
                )}

                <h2 className="font-semibold text-lg">{work.workTitle}</h2>
                <p className="text-sm text-gray-600 mt-1">{work.description}</p>

                <div className="text-sm mt-2 text-gray-500">
                  {new Date(work.date).toDateString()} <br />
                  {work.time}
                </div>

                {work.status === "active" && work.assignedWorker && (
                  <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
                    <p className="text-green-700 font-bold text-sm">
                      Worker Assigned
                    </p>
                    <p className="text-green-600 text-xs mt-1">
                      Name: {work.assignedWorker.fullName}
                    </p>
                    <p className="text-green-600 text-xs">
                      Mobile: {work.assignedWorker.user?.mobile}
                    </p>
                    <p className="text-green-600 text-xs font-semibold">
                      Winning Bid: ₹{work.winningBidAmount || "N/A"}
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
                    {work.userCompleted && (
                      <p className="text-green-600">
                        {" "}
                        You have completed this work
                      </p>
                    )}
                    {work.workerCompleted && !work.userCompleted && (
                      <p className="text-yellow-600">
                        {" "}
                        Worker has completed, waiting for your confirmation
                      </p>
                    )}
                    {work.workerCompleted &&
                      work.userCompleted &&
                      work.status === "completed" && (
                        <p className="text-green-600 font-bold">
                          {" "}
                          Work Completed Successfully!
                        </p>
                      )}
                  </div>
                )}

                <div className="mt-2">
                  <span
                    className={`px-2 py-1 rounded text-xs text-white 
                  ${work.status === "pending" && "bg-yellow-500"}
                  ${work.status === "active" && "bg-blue-500"}
                  ${work.status === "completed" && "bg-green-500"}
                `}
                  >
                    {work.status === "pending"
                      ? "Waiting for Bids"
                      : work.status === "active"
                        ? "Active - Work in Progress"
                        : "Completed "}
                  </span>
                </div>
              </div>
            );
          })}

        {works.length === 0 && (
          <div className="col-span-full text-center py-10">
            <p className="text-gray-500">No works created yet</p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-2 text-[#ff4d2d] font-semibold"
            >
              Create your first work →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkDashboard;
