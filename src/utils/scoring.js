const FILLERS = ["umm", "uh", "like", "matlab", "basically", "actually"];

/**
 * Analyses a transcript string for filler word usage and word count.
 * @param {string} transcript
 * @returns {{ fillerCounts: Record<string,number>, totalFillers: number, wordCount: number }}
 */
export function analyseTranscript(transcript) {
  const words = transcript.toLowerCase().split(/\s+/);
  const fillerCounts = {};
  FILLERS.forEach((f) => {
    fillerCounts[f] = words.filter((w) => w === f).length;
  });
  const totalFillers = Object.values(fillerCounts).reduce((a, b) => a + b, 0);
  const wordCount = words.filter((w) => w.length > 0).length;
  return { fillerCounts, totalFillers, wordCount };
}

/**
 * Returns the patience delta (negative means patience decreases).
 */
export function calculatePatienceDelta(analysis, _turnIndex) {
  let delta = 0;
  delta -= analysis.totalFillers * 5;
  if (analysis.wordCount < 5) delta -= 10;
  return delta;
}

/**
 * Calculates final score 0–100 from patience level and all turn analyses.
 */
export function calculateFinalScore(patienceFinal, allAnalyses) {
  const totalFillers = allAnalyses.reduce((sum, a) => sum + a.totalFillers, 0);
  const avgWords =
    allAnalyses.reduce((sum, a) => sum + a.wordCount, 0) / allAnalyses.length;
  const fillerPenalty = Math.min(totalFillers * 5, 25);
  const lengthScore = Math.min(avgWords * 2, 25);
  return Math.round(patienceFinal * 0.5 + (25 - fillerPenalty) + lengthScore);
}

/**
 * Checks if a string is predominantly Devanagari script.
 */
export function isDevanagari(text) {
  const devanagariChars = (text.match(/[\u0900-\u097F]/g) || []).length;
  const totalChars = text.replace(/\s/g, "").length;
  return totalChars > 0 && devanagariChars / totalChars > 0.6;
}

/**
 * Checks if a string has too many non-alphabetic characters (>40%).
 */
export function hasGarbledInput(text) {
  const nonAlpha = (text.match(/[^a-zA-Z\u0900-\u097F\s]/g) || []).length;
  const total = text.replace(/\s/g, "").length;
  return total > 0 && nonAlpha / total > 0.4;
}
