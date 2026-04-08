import { callLLM } from "../utils/llm.js";

// 🔒 Safe JSON parser (VERY IMPORTANT)
function safeParse(response) {
  try {
    return JSON.parse(response);
  } catch (err) {
    const match = response.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (e) {
        throw new Error("Invalid JSON from LLM");
      }
    }
    throw new Error("No valid JSON found in LLM response");
  }
}

export async function executeTask(task, context) {
  const prompt = `
You are a senior full-stack software engineer.

Your job is to IMPLEMENT the given task by generating REAL WORKING CODE.

STRICT RULES:
- Do NOT explain anything
- Do NOT give steps
- ONLY return valid JSON
- JSON MUST follow this structure EXACTLY:

{
  "files": [
    {
      "path": "string",
      "content": "full code"
    }
  ]
}

- Generate COMPLETE code (no placeholders like "// TODO")
- Follow the given tech stack strictly
- Use proper folder structure (e.g., backend/controllers/, frontend/components/)
- Code should be production-ready and runnable

----------------------

TASK:
${task.title}

DESCRIPTION:
${task.description}

TECH STACK:
Frontend: ${context.frontend}
Backend: ${context.backend}
Database: ${context.database}

----------------------

Return ONLY JSON. No extra text.
`;

  const rawOutput = await callLLM(prompt);

  console.log("🔍 RAW LLM OUTPUT:\n", rawOutput);

  let parsedOutput;

  try {
    parsedOutput = safeParse(rawOutput);
  } catch (err) {
    console.error("❌ JSON Parsing Failed. Raw output:", rawOutput);
    throw err;
  }

  // 🛡️ Validation layer
  if (!parsedOutput.files || !Array.isArray(parsedOutput.files)) {
    throw new Error("Invalid LLM response: 'files' array missing");
  }

  parsedOutput.files.forEach((file, index) => {
    if (!file.path || !file.content) {
      throw new Error(`Invalid file format at index ${index}`);
    }
  });

  return {
    ...task,
    output: parsedOutput,
    status: "done",
  };
}