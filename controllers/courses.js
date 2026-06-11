// const ollama = require("../services/ollama.service");
// const { resolveLanguage, getLangLabel } = require("../utils/lang.utils");

// const {
//   courseDescriptionPrompt,
//   courseShortDescriptionPrompt,

// } = require("../prompts/course.prompts");

//  async function generateDescription(req, res) {
//   try {
//     const { course_title } = req.body;
//     if (!course_title) {
//       return res.status(400).json({ success: false, error: "course_title is required" });
//     }

//     const lang = resolveLanguage(req.body.lang);
//     const { system, user } = courseDescriptionPrompt(req.body, lang);
//     const result = await ollama.generateJSON(user, system);

//     // Validate the AI returned the expected fields
//     if (!result.short_description || !result.full_description) {
//       return res.status(422).json({
//         success: false,
//         error: "AI returned incomplete data — retry or check the model",
//         raw: result,
//       });
//     }

//     return res.json({
//       success: true,
//       lang: getLangLabel(lang),
//       data: {
//         short_description: result.short_description,
//         full_description:  result.full_description,
//       },
//     });
//   } catch (err) {
//     console.error("[course/generate-description]", err.message);
//     return res.status(500).json({ success: false, error: err.message });
//   }
// }


// async function generateShortDescription(req, res) {
//   try {
//     const { course_title } = req.body;
//     if (!course_title) {
//       return res.status(400).json({ success: false, error: "course_title is required" });
//     }

//     const lang = resolveLanguage(req.body.lang);
//     const { system, user } = courseShortDescriptionPrompt(req.body, lang);
//     const result = await ollama.generateJSON(user, system);

//     if (!result.short_description) {
//       return res.status(422).json({ success: false, error: "AI did not return short_description" });
//     }

//     return res.json({
//       success: true,
//       lang: getLangLabel(lang),
//       data: { short_description: result.short_description },
//     });
//   } catch (err) {
//     console.error("[course/generate-short-description]", err.message);
//     return res.status(500).json({ success: false, error: err.message });
//   }
// }


// module.exports = {
//   generateDescription,
//   generateShortDescription,

// };


const ollama = require("../services/ollama.service");
const { resolveLanguage, getLangLabel } = require("../utils/lang.utils");

const {
  courseDescriptionPrompt,
  courseShortDescriptionPrompt,
} = require("../prompts/course.prompts");

async function generateDescription(req, res) {
  try {
    console.log("\n==============================");
    console.log("[generateDescription] Request received");
    console.log("==============================");

    console.log(
      "[Request Size]",
      JSON.stringify(req.body).length,
      "characters"
    );

    const { course_title } = req.body;

    if (!course_title) {
      return res.status(400).json({
        success: false,
        error: "course_title is required",
      });
    }

    const lang = resolveLanguage(req.body.lang);

    console.time("Prompt Generation");

    const { system, user } = courseDescriptionPrompt(req.body, lang);

    console.timeEnd("Prompt Generation");

    console.log("[System Prompt Length]", system?.length || 0);
    console.log("[User Prompt Length]", user?.length || 0);

    console.time("Ollama Request");

    const result = await ollama.generateJSON(user, system);

    console.timeEnd("Ollama Request");

    console.log("[AI Response]", result);

    if (!result.short_description || !result.full_description) {
      return res.status(422).json({
        success: false,
        error: "AI returned incomplete data — retry or check the model",
        raw: result,
      });
    }

    return res.json({
      success: true,
      lang: getLangLabel(lang),
      data: {
        short_description: result.short_description,
        full_description: result.full_description,
      },
    });
  } catch (err) {
    console.error("[course/generate-description]", err);

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
}

async function generateShortDescription(req, res) {
  try {
    console.log("\n==============================");
    console.log("[generateShortDescription] Request received");
    console.log("==============================");

    console.log(
      "[Request Size]",
      JSON.stringify(req.body).length,
      "characters"
    );

    const { course_title } = req.body;

    if (!course_title) {
      return res.status(400).json({
        success: false,
        error: "course_title is required",
      });
    }

    const lang = resolveLanguage(req.body.lang);

    console.time("Prompt Generation");

    const { system, user } = courseShortDescriptionPrompt(req.body, lang);

    console.timeEnd("Prompt Generation");

    console.log("[System Prompt Length]", system?.length || 0);
    console.log("[User Prompt Length]", user?.length || 0);

    console.time("Ollama Request");

    const result = await ollama.generateJSON(user, system);

    console.timeEnd("Ollama Request");

    console.log("[AI Response]", result);

    if (!result.short_description) {
      return res.status(422).json({
        success: false,
        error: "AI did not return short_description",
      });
    }

    return res.json({
      success: true,
      lang: getLangLabel(lang),
      data: {
        short_description: result.short_description,
      },
    });
  } catch (err) {
    console.error("[course/generate-short-description]", err);

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
}

module.exports = {
  generateDescription,
  generateShortDescription,
};