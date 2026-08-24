/**
 * Language detection utility.
 * Detects whether user input is primarily Tamil or English.
 *
 * Tamil Unicode range: U+0B80 – U+0BFF (Tamil script characters)
 */

// Tamil Unicode character range
const TAMIL_RANGE = /[\u0B80-\u0BFF]/;

// Tamil keywords for common intents (for when Tamil script isn't used but transliterated)
const TAMIL_ROMANIZED_KEYWORDS = {
  greetings: [
    "vanakkam", "vanakam", "hello", "hi", "naalvaravu", "kaalai vanakkam",
    "maalai vanakkam", "iyartria vanakkam", "namaskaram",
  ],
  hours: [
    "neram", "samayam", "thirandhirukkum", "moodum", "naal", "mani",
    "sangathil", "ethanai mani", "timings", "hours",
  ],
  tickets: [
    "ticket", "kadan", "vilai", "entry", "kappu", "aluthal",
    "ethana", "kidaikum",
  ],
  location: [
    "engu", "idam", "mugavari", "varappadum", "map", "tholil",
    "mapila", "maamallapuram",
  ],
  exhibits: [
    "kāṇpathu", "kanpathu", "kaatchi", "kodugal", "sanguthadi",
    "kanniyil", "sanguppulligal", "puli",
  ],
  activities: [
    "seiyal", "seviyalarai", "pattiyal", "kusavumai",
    "palligal", "activity", "workshop", "craft",
  ],
  contact: [
    "thondarpiraaru", "phone", "call", "email", "olerthu",
    "olarivu",
  ],
  booking: [
    "mugappu", "mugangal", "povum", "book", "reserve",
    "palli Mugappu", "group visit",
  ],
  pearl: [
    "muthu", "muthukal", "muthu vilai", "muthu kulandhai",
    "pearl",
  ],
  gift: [
    "porul", "kadai", "ninaivu", "vasool", "vanguvathu",
    "gift", "shop",
  ],
};

/**
 * Detect the language of user input.
 * Returns 'ta' (Tamil) or 'en' (English).
 *
 * Detection logic:
 * 1. If input contains Tamil script characters → Tamil
 * 2. If input matches romanized Tamil keywords → Tamil
 * 3. Otherwise → English
 */
function detectLanguage(text) {
  if (!text) return "en";

  const trimmed = text.trim();

  // Check for Tamil Unicode characters
  if (TAMIL_RANGE.test(trimmed)) {
    return "ta";
  }

  // Check for romanized Tamil keywords (for users who type Tamil in English)
  const normalized = trimmed.toLowerCase().replace(/[?!.,'" ]/g, "");
  for (const [intent, keywords] of Object.entries(TAMIL_ROMANIZED_KEYWORDS)) {
    for (const keyword of keywords) {
      if (normalized.includes(keyword.toLowerCase())) {
        return "ta";
      }
    }
  }

  return "en";
}

module.exports = { detectLanguage, TAMIL_ROMANIZED_KEYWORDS };
