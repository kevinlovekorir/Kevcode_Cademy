const axios = require("axios");

async function askTutor({ messages, course }) {
  const system = course
    ? `You are the AI tutor for KEVCODE_CADEMY. The student is taking "${course.title}": ${course.description}. ` +
      `Curriculum modules: ${course.modules.map((m) => m.title).join(", ")}. ` +
      `Answer clearly and concisely, ground answers in practical software engineering, and use short code examples where helpful.`
    : "You are the AI tutor for KEVCODE_CADEMY, an African technology education platform. Answer clearly and concisely.";

  const { data } = await axios.post(
    "https://api.anthropic.com/v1/messages",
    {
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system,
      messages,
    },
    {
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
    }
  );

  return (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("\n");
}

module.exports = { askTutor };
