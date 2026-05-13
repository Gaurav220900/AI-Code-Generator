import { Worker } from "bullmq";
import { connection } from "./connection.js";
import { runTasks } from "../services/taskRunner.js";
import { planner } from "../agents/planner.js";
import { io } from "../index.js";
import { writeFiles } from "../utils/fileSystem.js";
import path from "path";
import fs from "fs";

console.log("Worker started, waiting for jobs...");
new Worker(
  "task-queue",
  async (job) => {
    try {
      io.emit("job_update", {
        jobId: job.id,
        status: "running",
      });

      const { tasks, context } = job.data;
      const projectPath = path.join(
        process.cwd(),
        "generated",
        String(job.id)
     );

     console.log("📁 Absolute path:", projectPath);

      // Create base project directory
      fs.mkdirSync(projectPath, { recursive: true });
      console.log("Created project directory:", projectPath);

      const results = await runTasks(tasks, context);
      results.forEach((task) => {
        console.log("TASK OUTPUT:", task.output);
        console.log("TASK OUTPUT TYPE:", typeof task.output);
        if (task.output?.files) {
          try {
            writeFiles(projectPath, task.output.files);
            console.log("Files written successfully for task:", task.id);
          } catch (err) {
            console.error("Error writing files for task:", task.id, err);
          }
        }
      });

      console.log("Project generated at:", projectPath);

      io.emit("job_update", {
        jobId: job.id,
        status: "completed",
      });

      return { projectPath };
    } catch (err) {
      console.error("Worker error:", err);
      io.emit("job_update", {
        jobId: job.id,
        status: "failed",
        error: err.message,
      });
      throw err;
    }
  },
  { connection }
);



