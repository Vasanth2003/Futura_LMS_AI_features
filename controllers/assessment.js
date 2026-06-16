

const ollama = require("../services/ollama.service");
const { questionGeneratePrompt, regenerateQuestionPrompt } = require("../prompts/assessment.prompts");
const { resolveLanguage, getLangLabel } = require("../utils/lang.utils");

const VALID_QUESTION_TYPES = ["mcq", "true_false", "short_answer"];

async function generateQuestions(req, res) {
  try {
    const { title, question_type } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, error: "title is required" });
    }
    if (!question_type) {
      return res.status(400).json({ success: false, error: "question_type is required. Use: mcq, true_false, or short_answer" });
    }
    if (!VALID_QUESTION_TYPES.includes(question_type.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: `Invalid question_type "${question_type}". Valid values: ${VALID_QUESTION_TYPES.join(", ")}`,
      });
    }

    const count = parseInt(req.body.count, 10) || 5;
    if (count > 20) {
      return res.status(400).json({ success: false, error: "Maximum 20 questions per request" });
    }

    const lang = resolveLanguage(req.body.lang);
    const { system, user } = questionGeneratePrompt({ ...req.body, count }, lang);
    const result = await ollama.generateJSON(user, system);

    if (!result.questions || !Array.isArray(result.questions)) {
      return res.status(422).json({
        success: false,
        error: "AI did not return a questions array — retry the request",
        raw: result,
      });
    }

    const questions = result.questions.map((q, idx) => ({
      question_text:   q.question_text   || `Question ${idx + 1}`,
      question_type:   q.question_type   || question_type,
      options:         Array.isArray(q.options) ? q.options : [],
      correct_answer:  q.correct_answer  || "",
      model_answer:    q.model_answer    || null,   // only for short_answer
      explanation:     q.explanation     || "",
      marks:           parseFloat(q.marks) || parseFloat(req.body.marks_per_question) || 1,
    }));

    return res.json({
      success: true,
      lang: getLangLabel(lang),
      data: {
        assessment_title: title,
        question_type,
        total_generated: questions.length,
        questions,
      },
    });
  } catch (err) {
    console.error("[assessment/generate-questions]", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}



async function regenerateQuestion(req, res) {
  try {
    const { original_question } = req.body;
    if (!original_question) {
      return res.status(400).json({ success: false, error: "original_question is required" });
    }

    const lang = resolveLanguage(req.body.lang);
    const { system, user } = regenerateQuestionPrompt(req.body, lang);
    const result = await ollama.generateJSON(user, system);

    if (!result.question_text) {
      return res.status(422).json({ success: false, error: "AI did not return a valid replacement question" });
    }

    return res.json({
      success: true,
      lang: getLangLabel(lang),
      data: {
        question_text:  result.question_text,
        question_type:  result.question_type  || req.body.question_type || "mcq",
        options:        Array.isArray(result.options) ? result.options : [],
        correct_answer: result.correct_answer || "",
        explanation:    result.explanation    || "",
        marks:          parseFloat(result.marks) || parseFloat(req.body.marks) || 1,
      },
    });
  } catch (err) {
    console.error("[assessment/regenerate-question]", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { generateQuestions, regenerateQuestion };
