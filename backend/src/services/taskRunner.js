import { executeTask } from "../agents/executor.js";
import { reviewTask } from "../agents/reviewer.js";
import { retryTask } from "../agents/retry.js";
import { log } from "../utils/logger.js";
import { io } from "../index.js";
function canExecute(task, completedSet) {
  return task.dependencies.every(depId =>
    completedSet.has(depId)
  );
}

export async function runTasks(tasks, context) {
  if (!Array.isArray(tasks)) {
    throw new Error("Tasks must be an array");
  }

  // ✅ Normalize tasks
  let results = tasks.map(task => ({
    ...task,
    status: "pending",
    retries: 0,
    maxRetries: 2
  }));

  const completed = new Set();

  while (completed.size < results.length) {

    // ✅ Get executable tasks (dependencies satisfied)
    const readyTasks = results.filter(
      task =>
        !completed.has(task.id) &&
        canExecute(task, completed)
    );

    if (readyTasks.length === 0) {
      throw new Error("Circular dependency detected or deadlock");
    }

    log(`READY TASKS: ${readyTasks.map(t => t.title).join(", ")}`);

    // 🔥 PARALLEL EXECUTION
    const executed = await Promise.all(
      readyTasks.map(async (task) => {
         log(`[START] Task ${task.id}: ${task.title}`);
         io.emit("task_update", {
            id: task.id,
            status: "running",
         });
    
         const result = await executeTask(task, context);

         log(`[EXECUTED] Task ${task.id}`);
         io.emit("task_update", {
        id: task.id,
        status: "executed",
        });

         return result;
    })
  );

    // 🔍 REVIEW
    const reviewed = await Promise.all(
      executed.map(async (task) => {
        const review = await reviewTask(task);

        if (review.status === "fail") {

          log(`[FAILED] Task ${task.id}: ${review.reason}`);
          io.emit("task_update", {
          id: task.id,
          status: "failed",
          error: review.reason,
          });
          return {
            ...task,
            status: "failed",
            error: review.reason
          };
        }

        log(`[DONE] Task ${task.id}`);
        io.emit("task_update", {
        id: task.id,
        status: "done",
        output: task.output,
        });

        return {
          ...task,
          status: "done"
        };
      })
    );

    // 🔁 HANDLE RESULTS
    for (let reviewedTask of reviewed) {
      const index = results.findIndex(t => t.id === reviewedTask.id);

      if (reviewedTask.status === "done") {
        results[index] = reviewedTask;
        completed.add(reviewedTask.id);
      } else {
        // retry logic
        if (reviewedTask.retries < reviewedTask.maxRetries) {
          const retried = await retryTask(reviewedTask, context);
          results[index] = retried;
          log(`[RETRY] Task ${reviewedTask.id} (Attempt ${reviewedTask.retries + 1})`);
          io.emit("task_update", {
            id: reviewedTask.id,
            status: "retrying",
          });
        } else {
          results[index] = reviewedTask;
          completed.add(reviewedTask.id); // mark as done to avoid infinite loop
        }
      }
    }
  }

  return results;
}