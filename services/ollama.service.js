
const axios = require("axios");

const BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const MODEL    = process.env.OLLAMA_MODEL    || "llama3.1:8b";
const TIMEOUT  = parseInt(process.env.OLLAMA_TIMEOUT || "120000", 10);


// async function generate(userPrompt, systemPrompt = "") {
//   const fullPrompt = systemPrompt
//     ? `${systemPrompt}\n\n${userPrompt}`
//     : userPrompt;

//   console.log("[OLLAMA MODEL]", MODEL);
//   console.log("[PROMPT SIZE]", fullPrompt.length);

//   console.time("OLLAMA_API_CALL");

//   const response = await axios.post(
//     `${BASE_URL}/api/generate`,
//     {
//       model: MODEL,
//       prompt: fullPrompt,
//       format: "json",
//       stream: false,
//       options: {
//         temperature: 0.7,
//         top_p: 0.9,
//         num_predict: 512,
//       },
//     },
//     {
//       timeout: 300000, // 5 minutes
//     }
//   );

//   console.timeEnd("OLLAMA_API_CALL");

//   return response.data.response;
// }

// async function generate(userPrompt, systemPrompt = "") {
//   console.log("[OLLAMA MODEL]", MODEL);

//   const response = await axios.post(
//     `${BASE_URL}/api/chat`,
//     {
//       model: MODEL,
//       stream: false,
//       format: "json",
//       messages: [
//         {
//           role: "system",
//           content: systemPrompt,
//         },
//         {
//           role: "user",
//           content: userPrompt,
//         },
//       ],
//       options: {
//         temperature: 0.2,
//         top_p: 0.8,
//         num_predict: 300,
//       },
//     },
//     {
//       timeout: TIMEOUT,
//     }
//   );

//   console.log(
//     "[OLLAMA RAW]",
//     JSON.stringify(response.data, null, 2)
//   );

//   return response.data?.message?.content || "";
// }

// async function generate(userPrompt, systemPrompt = "") {
//   console.log("[OLLAMA MODEL]", MODEL);

//   const fullPrompt = `
// ${systemPrompt}

// IMPORTANT:
// Respond ONLY with valid JSON.
// No reasoning.
// No explanation.
// No markdown.

// ${userPrompt}
// `;

//   const response = await axios.post(
//     `${BASE_URL}/api/generate`,
//     {
//       model: MODEL,
//       prompt: fullPrompt,

//       stream: false,

//       options: {
//         temperature: 0,
//         top_p: 0.5,
//         num_predict: 220,
//         num_ctx: 2048,
//       },
//     },
//     {
//       timeout: TIMEOUT,
//     }
//   );

//   console.log(
//     "[OLLAMA RAW]",
//     JSON.stringify(response.data, null, 2)
//   );

//   const output = response.data?.response?.trim();

//   if (!output) {
//     throw new Error("Empty model output");
//   }

//   return output;
// }

async function generate(userPrompt, systemPrompt = "", schema = null) {
  console.log("[OLLAMA MODEL]", MODEL);

  const body = {
    model: MODEL,

    prompt: `
${systemPrompt}

Return ONLY JSON.

${userPrompt}
`,

    stream: false,

    options: {
      temperature: 0,
      top_p: 0.5,
      num_predict: 1200,
      num_ctx: 4096,
    },
  };

  if (schema) {
    body.format = schema;
  }

  const response = await axios.post(
    `${BASE_URL}/api/generate`,
    body,
    {
      timeout: TIMEOUT,
    }
  );

  console.log(
    "[OLLAMA RAW]",
    response.data.response?.slice(0, 1000)
  );

  return response.data.response;
}


async function generateJSON(userPrompt, systemPrompt = "") {
  const raw = await generate(userPrompt, systemPrompt);
  return safeParseJSON(raw);
}


// function safeParseJSON(text) {
//   if (!text || typeof text !== "string") {
//     throw new Error("Empty or invalid response from AI model");
//   }

//   const curlyStart  = text.indexOf("{");
//   const bracketStart = text.indexOf("[");

//   let start;
//   if (curlyStart === -1 && bracketStart === -1) {
//     throw new Error("No JSON found in AI response. Raw: " + text.slice(0, 200));
//   } else if (curlyStart === -1) {
//     start = bracketStart;
//   } else if (bracketStart === -1) {
//     start = curlyStart;
//   } else {
//     start = Math.min(curlyStart, bracketStart);
//   }

//   const opener = text[start];
//   const closer = opener === "{" ? "}" : "]";
//   const end = text.lastIndexOf(closer);

//   if (end === -1 || end <= start) {
//     throw new Error("Malformed JSON in AI response. Raw: " + text.slice(0, 200));
//   }

//   const jsonStr = text.slice(start, end + 1);

//   try {
//     return JSON.parse(jsonStr);
//   } catch (e) {
//     throw new Error(`JSON parse failed: ${e.message}. Extracted: ${jsonStr.slice(0, 300)}`);
//   }
// }

function safeParseJSON(text) {
  if (!text || typeof text !== "string") {
    throw new Error("Empty or invalid response from AI model");
  }

  const start = text.indexOf("{");

  if (start === -1) {
    throw new Error(
      "No JSON found. Raw: " +
      text.slice(0, 300)
    );
  }

  let jsonStr = text.slice(start).trim();

  try {
    return JSON.parse(jsonStr);
  } catch {
    // try simple repair
    while (jsonStr.length > 0) {
      try {
        return JSON.parse(jsonStr + "]}}");
      } catch {}

      try {
        return JSON.parse(jsonStr + "}}");
      } catch {}

      jsonStr = jsonStr.slice(0, -1);
    }

    throw new Error(
      "Unable to repair malformed JSON"
    );
  }
}


async function checkHealth() {
  try {
    const res = await axios.get(`${BASE_URL}/api/tags`, { timeout: 5000 });
    const models = (res.data.models || []).map((m) => m.name);
    const hasModel = models.some((m) => m.startsWith(MODEL.split(":")[0]));
    return { ok: true, models, activeModel: MODEL, modelLoaded: hasModel };
  } catch (err) {
    return { ok: false, models: [], activeModel: MODEL, modelLoaded: false, error: err.message };
  }
}

module.exports = { generate, generateJSON, safeParseJSON, checkHealth };
