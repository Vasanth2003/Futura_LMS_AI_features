
const SUPPORTED = ["english", "tamil"];


function resolveLanguage(lang) {
  if (!lang) return process.env.DEFAULT_LANG || "english";
  const normalized = lang.toLowerCase().trim();
  if (!SUPPORTED.includes(normalized)) {
    throw new Error(`Unsupported language "${lang}". Accepted values: english, tamil`);
  }
  return normalized;
}


function getLangInstruction(lang) {
  if (lang === "tamil") {
    return (
      "CRITICAL LANGUAGE RULE: You MUST write ALL content values in Tamil language (தமிழ்). " +
      "This includes: descriptions, titles, questions, explanations, feedback, and any other text fields. " +
      "JSON keys must stay in English (e.g. \"short_description\", \"question_text\"). " +
      "The VALUES inside those keys must be in Tamil script. " +
      "Do NOT mix English words into Tamil sentences. " +
      "Do NOT write any English words in any value field."
    );
  }
  return "Write all content in clear, professional English suitable for a school setting.";
}


function getLangLabel(lang) {
  return lang === "tamil" ? "Tamil (தமிழ்)" : "English";
}

module.exports = { resolveLanguage, getLangInstruction, getLangLabel };
