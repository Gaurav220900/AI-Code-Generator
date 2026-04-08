import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema({
  projectId: String,
  title: String,
  description: String,
  status: {
    type: String,
    enum: ["pending", "in-progress", "done", "failed"],
    default: "pending",
  },
  output: String,
  retries: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 2 }
});

export const Task = mongoose.model("Task", TaskSchema);