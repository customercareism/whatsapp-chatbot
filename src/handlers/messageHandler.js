const { faqKeywords, responses } = require("../data/faq");
const { faqKeywordsTa, responsesTa } = require("../data/faqTa");
const {
  sendTextMessage,
  sendButtonMessage,
  sendImageMessage,
  sendLocationMessage,
  getMediaUrl,
  downloadMedia,
} = require("../services/whatsappApi");
const { generateAIResponse } = require("../services/aiService");
const { detectLanguage } = require("../services/languageDetector");
const {
  getUserState,
  updateUserState,
  clearUserState,
  addToHistory,
  getHistory,
} = require("../services/userState");
const { handleBookingFlow } = require("./bookingHandler");
const { logMessage, trackDailyEvent } = require("../models/Analytics");
const { media, intentMediaMap, mediaCaptionsTa } = require("../data/media");

/**
 * Main message handler — routes incoming WhatsApp messages
 * Supports English and Tamil (தமிழ்), text and media messages
 */
async function handleMessage(message, contacts) {
  const from = message.from;
  const contactName = contacts?.[0]?.profile?.name || "Friend";

  // ── Handle incoming media messages ──────────────────
  if (message.type === "image") {
    return await handleIncomingImage(from, message, contactName);
  }
  if (message.type === "video") {
    return await handleIncomingVideo(from, message, contactName);
  }
  if (message.type === "audio") {
    return await handleIncomingAudio(from, contactName);
  }
  if (message.type === "document") {
    return await handleIncomingDocument(from, message, contactName);
  }

  // ── Handle text messages ────────────────────────────
  const originalText = message.text?.body?.trim() || "";
  const text = originalText.toLowerCase();

  // Detect language
  const lang = detectLanguage(originalText);
  console.log(`📩 Message from ${contactName} (${from}) [${lang}]: "${originalText}"`);

  // Pick the correct response/keyword set based on detected language
  const keywords = lang === "ta" ? faqKeywordsTa : faqKeywords;
  const resp = lang === "ta" ? responsesTa : responses;

  // Add user message to history (async — MongoDB)
  await addToHistory(from, "user", originalText);

  // Log analytics
  await logMessage({ phone: from, direction: "user", text: originalText, lang });

  // Check if user is in a conversation flow (e.g., booking)
  const userState = await getUserState(from);
  if (userState.flow) {
    return await handleBookingFlow(from, text, userState, contactName, lang);
  }

  // Match against FAQ keywords (in detected language)
  const intent = matchIntent(text, keywords);

  // Track daily analytics
  await trackDailyEvent({ phone: from, intent: intent || "ai_fallback", lang });

  // ── Send response with optional image ───────────────
  let response;
  let imageKey = null;

  switch (intent) {
    case "greetings":
      await sendTextMessage(from, resp.welcome.replace("{name}", contactName));
      // Send welcome image
      await sendImageReply(from, "welcome", lang);
      // Show main menu with buttons
      if (lang === "ta") {
        await sendButtonMessage(from, "உங்களுக்கு என்ன தெரிய வேண்டும்? 🐚", [
          { id: "btn_timings", title: "⏰ நேரம்" },
          { id: "btn_tickets", title: "🎟️ டிக்கெட்" },
          { id: "btn_location", title: "📍 இடம்" },
          { id: "btn_menu", title: "📋 மெனு" },
        ]);
      } else {
        await sendButtonMessage(from, "What would you like to know? 🐚", [
          { id: "btn_timings", title: "⏰ Timings" },
          { id: "btn_tickets", title: "🎟️ Tickets" },
          { id: "btn_location", title: "📍 Location" },
          { id: "btn_menu", title: "📋 Full Menu" },
        ]);
      }
      return;

    case "menu":
      response = resp.mainMenu;
      break;

    case "hours":
      response = resp.timings;
      break;

    case "tickets":
      response = resp.tickets;
      imageKey = "tickets";
      break;

    case "location":
      response = resp.location;
      imageKey = "location";
      break;

    case "exhibits":
      response = resp.exhibits;
      imageKey = "exhibits";
      break;

    case "activities":
      response = resp.activities;
      imageKey = "activities";
      break;

    case "pearl":
      response = resp.pearl;
      imageKey = "pearl";
      break;

    case "gift":
      response = resp.gift;
      imageKey = "gift";
      break;

    case "contact":
      response = resp.contact;
      break;

    case "booking":
      await updateUserState(from, {
        flow: "booking",
        step: 1,
        data: {},
        lang: lang,
      });
      response = resp.booking_intro;
      imageKey = "booking";
      break;

    case "photo":
      // User explicitly asked to see photos
      await sendTextMessage(
        from,
        lang === "ta"
          ? "📷 எங்கள் அருங்காட்சியகத்தின் புகைப்படங்கள் 👇"
          : "📷 Here are photos from our museum 👇"
      );
      // Send a gallery of images
      await sendImageReply(from, "exhibits", lang);
      await sendImageReply(from, "pearl", lang);
      await sendImageReply(from, "marine_life", lang);
      await sendImageReply(from, "rare_shells", lang);
      return;

    default:
      // Fall back to AI assistant (passes language hint)
      console.log(`🤖 Using AI assistant [${lang}] for: "${originalText}"`);
      const history = await getHistory(from);
      const aiResponse = await generateAIResponse(originalText, history, lang);

      if (aiResponse) {
        await addToHistory(from, "assistant", aiResponse);
        response = aiResponse;
      } else {
        response = resp.ai_error;
      }
      break;
  }

  // Send text response
  await sendTextMessage(from, response);
  await addToHistory(from, "assistant", response);

  // Send image if this intent has one
  if (imageKey) {
    await sendImageReply(from, imageKey, lang);
  }
}

/**
 * Send an image reply based on media key and language
 */
async function sendImageReply(to, imageKey, lang) {
  const image = media[imageKey];
  if (!image) return;

  const caption = lang === "ta"
    ? (mediaCaptionsTa[imageKey] || image.caption)
    : image.caption;

  if (image.url) {
    await sendImageMessage(to, image.url, caption);
  }
}

/**
 * Handle incoming image from user
 */
async function handleIncomingImage(from, message, contactName) {
  console.log(`📸 Image received from ${contactName} (${from})`);

  // Log the media event
  await logMessage({
    phone: from,
    direction: "user",
    text: "[image]",
    lang: "en",
  });

  await sendTextMessage(
    from,
    "📸 Thank you for sharing that photo! 🐚\n\n" +
    "Our team will review it. If you'd like to:\n" +
    "• Ask about the museum → type *menu*\n" +
    "• Book a visit → type *book*\n" +
    "• Ask anything → just type your question!"
  );
}

/**
 * Handle incoming video from user
 */
async function handleIncomingVideo(from, message, contactName) {
  console.log(`🎬 Video received from ${contactName} (${from})`);

  await logMessage({
    phone: from,
    direction: "user",
    text: "[video]",
    lang: "en",
  });

  await sendTextMessage(
    from,
    "🎬 Thank you for sharing that video!\n\nType *menu* to explore the museum, or ask me anything 🐚"
  );
}

/**
 * Handle incoming audio from user
 */
async function handleIncomingAudio(from, contactName) {
  console.log(`🎤 Audio received from ${contactName} (${from})`);

  await logMessage({
    phone: from,
    direction: "user",
    text: "[audio]",
    lang: "en",
  });

  await sendTextMessage(
    from,
    "🎤 We received your voice message!\n\n" +
    "I'm a text-based assistant. Please type your question and I'll help you right away! 🐚\n\n" +
    "Type *menu* to get started."
  );
}

/**
 * Handle incoming document from user
 */
async function handleIncomingDocument(from, message, contactName) {
  const filename = message.document?.filename || "document";
  console.log(`📄 Document "${filename}" received from ${contactName} (${from})`);

  await logMessage({
    phone: from,
    direction: "user",
    text: `[document: ${filename}]`,
    lang: "en",
  });

  await sendTextMessage(
    from,
    `📄 Thank you for sharing "${filename}"!\n\n` +
    "Our team will review it. Type *menu* if you need any help 🐚"
  );
}

/**
 * Match user input to an intent
 */
function matchIntent(text, keywords) {
  const normalized = text
    .toLowerCase()
    .replace(/[?!.,'"\u0B80-\u0BFF]/g, "")
    .trim();

  // Check for photo/image requests
  if (/\b(photo|photos|picture|pictures|image|images|pic|pics|gallery|see|show|dikha|katchi|padam)\b/.test(normalized)) {
    // Only match if it's about photos/images, not exhibits generally
    if (/\b(photo|photos|picture|pictures|image|images|pic|pics|gallery|padam|katchi)\b/.test(normalized)) {
      return "photo";
    }
  }

  // Check each intent's keywords
  for (const [intent, intentKeywords] of Object.entries(keywords)) {
    for (const keyword of intentKeywords) {
      if (normalized.includes(keyword.toLowerCase())) {
        return intent;
      }
    }
  }

  // Check for "menu" or numbered shortcuts
  if (/^(menu|options|\*|மெனு)$/.test(normalized)) return "menu";
  if (/^(1|timings?|time|hours?)$/.test(normalized)) return "hours";
  if (/^(2|ticket|price|cost|fee)$/.test(normalized)) return "tickets";
  if (/^(3|location|direction|address|map|where)$/.test(normalized)) return "location";
  if (/^(4|exhibit|see|see what|collection|species)$/.test(normalized)) return "exhibits";
  if (/^(5|activit|workshop|craft|tour|program)$/.test(normalized)) return "activities";
  if (/^(6|book|booking|visit|reserve)$/.test(normalized)) return "booking";
  if (/^(7|pearl)$/.test(normalized)) return "pearl";
  if (/^(8|gift|shop|souvenir|buy)$/.test(normalized)) return "gift";
  if (/^(9|contact|phone|call|email)$/.test(normalized)) return "contact";

  // Button reply IDs
  if (normalized === "btn_timings") return "hours";
  if (normalized === "btn_tickets") return "tickets";
  if (normalized === "btn_location") return "location";
  if (normalized === "btn_menu") return "menu";

  return null;
}

module.exports = { handleMessage };
