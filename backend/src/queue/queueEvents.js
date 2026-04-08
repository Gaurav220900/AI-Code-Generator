import { QueueEvents } from "bullmq";
import { connection } from "./connection.js";

export const queueEvents = new QueueEvents("task-queue", {
  connection,
});

queueEvents.on("completed", ({ jobId, returnvalue }) => {
  console.log("Job completed:", jobId);
});