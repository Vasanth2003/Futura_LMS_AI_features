
const { getLangInstruction } = require("../utils/lang.utils");


function questionGeneratePrompt(data, lang) {
  const langRule = getLangInstruction(lang);
  const qtype    = (data.question_type || "mcq").toLowerCase();
  const count    = data.count || 5;
  const marks    = data.marks_per_question || 1;

  const typeInstructions = {
    mcq: `Each question must have EXACTLY 4 options labeled A), B), C), D).
The correct_answer field must contain the FULL text of the correct option (e.g. "A) Paris").
The explanation field must explain WHY that option is correct.`,

    true_false: `Each question is a statement that is either True or False.
The options array must be exactly: ["True", "False"].
The correct_answer must be either "True" or "False".
The explanation must explain why the statement is true or false.`,

    short_answer: `These are open-ended questions requiring a short written response (1-3 sentences).
Do NOT include an options array.
Include a model_answer field with an ideal sample answer.
The explanation field should describe what a full-marks answer would contain.`,
  };

  const typeGuide = typeInstructions[qtype] || typeInstructions.mcq;

  const system = `You are an expert school exam question writer.
${langRule}
Return valid JSON only. No preamble, no explanation outside the JSON.`;

  const user = `Create ${count} ${qtype} questions for the following assessment:

Assessment Title: ${data.title}
Topic / Description: ${data.description || data.title}
Subject: ${data.subject || "General"}
Grade / Class: ${data.grade || "Not specified"}
Difficulty Level: ${data.difficulty || "medium"}  [easy / medium / hard]
Marks per question: ${marks}

Question Type Instructions:
${typeGuide}

Return ONLY this JSON:
{
  "questions": [
    {
      "question_text": "The question",
      "question_type": "${qtype}",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correct_answer": "A) option1",
      "model_answer": "Only for short_answer type — omit for mcq and true_false",
      "explanation": "Why this is the correct answer",
      "marks": ${marks}
    }
  ]
}

Generate exactly ${count} questions. Make sure questions are unique and vary in what they test.`;

  return { system, user };
}


function regenerateQuestionPrompt(data, lang) {
  const langRule = getLangInstruction(lang);
  const qtype    = data.question_type || "mcq";

  const system = `You are an exam question writer for a school assessment platform.
${langRule}
Return valid JSON only. No extra text.`;

  const user = `Replace the following question with a better one on the same topic.

Assessment Context: ${data.context || data.assessment_title || "Not provided"}
Original Question: ${data.original_question}
Question Type: ${qtype}
Reason for Replacement: ${data.reason || "Teacher requested a replacement"}

Generate ONE new question that is different from the original but tests the same topic.

Return ONLY this JSON:
{
  "question_text": "New question text",
  "question_type": "${qtype}",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "correct_answer": "A) ...",
  "explanation": "Why this answer is correct",
  "marks": ${data.marks || 1}
}`;

  return { system, user };
}

module.exports = { questionGeneratePrompt, regenerateQuestionPrompt };
