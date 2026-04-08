import { callLLM } from "../utils/llm.js";

export async function planner(state) {
 const prompt = `
You are a senior software architect.

Break the following goal into tasks AND decide the tech stack.

Return ONLY valid JSON. No explanation.

Format:
{
  "tasks": [
    {
      "id": "1",
      "title": "string",
      "description": "string",
      "dependencies": []
    }
  ],
  "context": {
    "frontend": "string",
    "backend": "string",
    "database": "string"
  }
}

Rules:
- Tasks must be clear and actionable
- Add dependencies where required
- Keep IDs as strings
- Choose a realistic tech stack

Goal: ${state.userGoal}
`;

  const response = await callLLM(prompt);
  const parsed = JSON.parse(response);

  // ✅ validation (important)
  if (!Array.isArray(parsed.tasks)) {
    throw new Error("Planner did not return tasks array");
  }

  console.log("tasks:", parsed);

  if(!parsed.context || !parsed.context.frontend || !parsed.context.backend || !parsed.context.database) {
    throw new Error("Planner did not return complete context");
  }

  return {
    ...state,
    tasks: parsed.tasks,       // ✅ FIX
    context: parsed.context,   // ✅ ADD THIS
  };
}