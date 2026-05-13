import { callLLM } from "../utils/llm.js";
import { safeJSONParse } from "../utils/jsonParser.js";


export async function executeTask(task, context) {
  const prompt = `
You are a senior developer.

Execute this task by generating actual code.

Return ONLY JSON:

{
  "files": [
    {
      "path": "string",
      "content": "string"
    }
  ],
  "commands": ["string"]
}

Rules:
- Follow the tech stack strictly
- Generate production-ready code
- Do not explain anything

Task: ${task.title}
Description: ${task.description}

Tech Stack:
Frontend: ${context.frontend}
Backend: ${context.backend}
Database: ${context.database}
`;

  const output = await callLLM(prompt);

  return {
    ...task,
    output: safeJSONParse(output),
    status: "in-progress",
  };
}