

const { getLangInstruction } = require("../utils/lang.utils");

function courseDescriptionPrompt(data, lang) {
  const langRule = getLangInstruction(lang);

  const system = `You are a professional curriculum designer for a school platform.
${langRule}
You ALWAYS respond with valid JSON only. No explanation before or after the JSON. No markdown code blocks.`;

  const user = `Generate course descriptions for the following course:

Course Title: ${data.course_title}
Category: ${data.category || "General"}
Difficulty Level: ${data.difficulty_level || "Intermediate"}
Language of Instruction: ${data.language || "English"}
Tags: ${data.tags || "None provided"}
Prerequisites: ${data.prerequisites || "None"}

Return ONLY this exact JSON structure:
{
  "short_description": "A concise 2-3 sentence overview of the course. Maximum 300 characters. Should be engaging and informative.",
  "full_description": "A detailed 5-7 paragraph description. Cover: (1) What the course is about, (2) What students will learn, (3) Who it is for, (4) Prerequisites, (5) Course structure overview, (6) Learning outcomes and career/academic relevance."
}`;

  return { system, user };
}

function courseShortDescriptionPrompt(data, lang) {
  const langRule = getLangInstruction(lang);

  const system = `You are a curriculum content writer for a school LMS.
${langRule}
Respond with valid JSON only. No extra text.`;

  const maxChars = data.max_chars || 300;

  const user = `Write a short course description for:

Course Title: ${data.course_title}
Category: ${data.category || "General"}

Requirements:
- Maximum ${maxChars} characters
- 2-3 sentences
- Engaging and appropriate for a school audience

Return ONLY:
{
  "short_description": "your generated description here"
}`;

  return { system, user };
}



module.exports = {
  courseDescriptionPrompt,
  courseShortDescriptionPrompt,

};
