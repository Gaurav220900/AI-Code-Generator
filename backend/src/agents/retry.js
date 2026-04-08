import { callLLM } from "../utils/llm.js";

export async function retryTask(task, context) {
  const prompt = `
The following task failed.

Task: ${task.title}
Previous Output: ${task.output}
Error: ${task.error}

Tech Stack:
Frontend: ${context.frontend}
Backend: ${context.backend}
Database: ${context.database}

Fix the output while strictly following this tech stack.
`;

  const output = await callLLM(prompt);

  return {
    ...task,
    output,
    retries: task.retries + 1,
    status: "in-progress",
  };
}