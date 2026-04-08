import { callLLM } from "../utils/llm.js";

export async function reviewTask(task) {
 const prompt = `
You are a strict task reviewer.

Evaluate if the task output successfully completes the task.

Return ONLY valid JSON.

Format:
{
  "status": "pass" or "fail",
  "reason": "short explanation"
}

Rules:
- Do NOT check for JSON format
- Focus on correctness and completeness

Task: ${task.title}
Output: ${task.output}
`;

  const res = await callLLM(prompt);
  return JSON.parse(res);
}