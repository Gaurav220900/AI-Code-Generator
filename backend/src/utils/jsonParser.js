export function safeJSONParse(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    console.error("❌ JSON Parse Error:", text);

    // try to extract JSON manually (important)
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (e) {
        console.error("❌ Still invalid JSON");
      }
    }

    return null;
  }
}