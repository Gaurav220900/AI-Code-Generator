import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./db/mongo.js";
import { createGraph } from "./graph/graph.js";
import { runTasks } from "./services/taskRunner.js";
import cors from "cors";
import { getLogs, clearLogs } from "./utils/logger.js";
import { Server } from "socket.io";
import { taskQueue } from "./queue/taskQueue.js";
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());


await connectDB();



const server = app.listen(5000, () => {
  console.log("Server running on port 5000");
});

export const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.post("/run-project", async (req, res) => {
  const { goal } = req.body;


  try{
  clearLogs();

  const graph = createGraph();

  // Step 1: Plan
  const state = await graph.invoke({
    userGoal: goal,
  });

io.emit("init_tasks", state.tasks);

  // Step 2: Execute + Review
   const job = await taskQueue.add("run-project", {
      tasks: state.tasks,
      context: state.context,
    });

    io.emit("job_update", {
    jobId: job.id,
    status: "queued",
  });

    // ✅ Step 4: Immediate response
    res.json({
      jobId: job.id,
      message: "Job started",
    });

  }catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Something went wrong",
    });
  }
});