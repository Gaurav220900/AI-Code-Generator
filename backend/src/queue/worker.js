import { Worker } from "bullmq";
import { connection } from "./connection.js";
import { runTasks } from "../services/taskRunner.js";
import { planner } from "../agents/planner.js";
import { io } from "../index.js";

new Worker(
  "task-queue",
  async (job) => {

    io.emit("job_update", {
      jobId: job.id,
      status: "running",
    });

    const { tasks, context } = job.data;

    const results = await runTasks(tasks, context);

    io.emit("job_update", {
      jobId: job.id,
      status: "completed",
    });


    return results;
  },
  { connection }
);



