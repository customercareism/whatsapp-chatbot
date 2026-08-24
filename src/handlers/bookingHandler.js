const { responses, museumInfo } = require("../data/faq");
const { responsesTa } = require("../data/faqTa");
const { sendTextMessage } = require("../services/whatsappApi");
const { updateUserState, clearUserState } = require("../services/userState");
const { detectLanguage } = require("../services/languageDetector");
const { createBooking } = require("../models/Booking");

/**
 * Handle the booking conversation flow step by step.
 * Supports English and Tamil (தமிழ்).
 *
 * Flow:
 * Step 1: Ask for name → collect name
 * Step 2: Ask for date → collect date
 * Step 3: Ask for number of visitors → collect count
 * Step 4: Ask for visit type → collect type
 * Step 5: Confirm & complete → save to MongoDB
 */
async function handleBookingFlow(phoneNumber, text, userState, contactName, lang) {
  const { step, data } = userState;

  // Use stored language from booking start, or detect from current message
  const bookingLang = userState.lang || lang || detectLanguage(text);
  const resp = bookingLang === "ta" ? responsesTa : responses;

  switch (step) {
    // Step 1: Collect name
    case 1: {
      const name = text.trim();
      if (name.length < 2) {
        await sendTextMessage(
          phoneNumber,
          bookingLang === "ta"
            ? "தயவுசெய்து உங்கள் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துக்கள்):"
            : "Please enter your name (at least 2 characters):"
        );
        return;
      }
      data.name = name.charAt(0).toUpperCase() + name.slice(1);
      await updateUserState(phoneNumber, { step: 2, data });
      await sendTextMessage(
        phoneNumber,
        bookingLang === "ta"
          ? `வணக்கம் ${data.name}! 👋\n\n📅 நீங்கள் எந்த தேதியில் வர விரும்புகிறீர்கள்?\n(எ.கா., 25/08/2026 அல்லது "இந்த சனிக்கிழமை")`
          : `Hi ${data.name}! 👋\n\n📅 What date would you like to visit?\n(E.g., 25/08/2026 or "this Saturday")`
      );
      return;
    }

    // Step 2: Collect date
    case 2: {
      const date = text.trim();
      if (date.length < 3) {
        await sendTextMessage(
          phoneNumber,
          bookingLang === "ta"
            ? "தயவுசெய்து சரியான தேதியை உள்ளிடவும் (DD/MM/YYYY):"
            : "Please enter a valid date (DD/MM/YYYY):"
        );
        return;
      }
      data.date = date;
      await updateUserState(phoneNumber, { step: 3, data });
      await sendTextMessage(
        phoneNumber,
        bookingLang === "ta"
          ? "👥 வருகையாளர்கள் எத்தனை பேர்?"
          : "👥 How many visitors will there be?"
      );
      return;
    }

    // Step 3: Collect visitor count
    case 3: {
      const count = parseInt(text.trim());
      if (isNaN(count) || count < 1) {
        await sendTextMessage(
          phoneNumber,
          bookingLang === "ta"
            ? "தயவுசெய்து சரியான எண்ணை உள்ளிடவும் (எ.கா., 5):"
            : "Please enter a valid number (e.g., 5):"
        );
        return;
      }
      data.visitors = count;
      await updateUserState(phoneNumber, { step: 4, data });
      await sendTextMessage(
        phoneNumber,
        bookingLang === "ta"
          ? `🎫 வருகை வகை என்ன?\n\n1️⃣ தனிநபர் / குடும்பம்\n2️⃣ பள்ளி குழு\n3️⃣ நிறுவனம் / சுற்றுலா குழு\n\n1, 2 அல்லது 3 தட்டச்சு செய்யுங்கள்:`
          : `🎫 What type of visit?\n\n1️⃣ Individual / Family\n2️⃣ School Group\n3️⃣ Corporate / Tour Group\n\nType 1, 2, or 3:`
      );
      return;
    }

    // Step 4: Collect visit type
    case 4: {
      let type;
      const input = text.trim();
      switch (input) {
        case "1":
        case "individual":
        case "family":
          type = bookingLang === "ta" ? "தனிநபர் / குடும்பம்" : "Individual / Family";
          break;
        case "2":
        case "school":
        case "college":
          type = bookingLang === "ta" ? "பள்ளி குழு" : "School Group";
          break;
        case "3":
        case "corporate":
        case "tour":
        case "group":
          type = bookingLang === "ta" ? "நிறுவனம் / சுற்றுலா குழு" : "Corporate / Tour Group";
          break;
        default:
          await sendTextMessage(
            phoneNumber,
            bookingLang === "ta"
              ? "தயவுசெய்து தேர்ந்தெடுக்கவும்: 1 (தனிநபர்), 2 (பள்ளி), அல்லது 3 (நிறுவனம்):"
              : "Please choose: 1 (Individual), 2 (School), or 3 (Corporate):"
          );
          return;
      }
      data.type = type;
      await updateUserState(phoneNumber, { step: 5, data });

      // Show confirmation
      const confirmation = bookingLang === "ta"
        ? `📋 *முகப்பு சுருக்கம்*\n\n👤 பெயர்: ${data.name}\n📅 தேதி: ${data.date}\n👥 வருகையாளர்கள்: ${data.visitors}\n🎫 வகை: ${data.type}\n\n✅ *உறுதிப்படுத்தவா?*\n\nஉறுதிப்படுத்த *ஆம்* தட்டச்சு செய்யுங்கள், அல்லது *ரத்துசெய்* மீண்டும் தொடங்க.`
        : `📋 *Booking Summary*\n\n👤 Name: ${data.name}\n📅 Date: ${data.date}\n👥 Visitors: ${data.visitors}\n🎫 Type: ${data.type}\n\n✅ *Confirm?*\n\nType *yes* to confirm, or *cancel* to start over.`;
      await sendTextMessage(phoneNumber, confirmation);
      return;
    }

    // Step 5: Confirm booking → save to MongoDB
    case 5: {
      const input = text.trim().toLowerCase();

      // Accept both English and Tamil confirm/cancel words
      const isConfirm = ["yes", "confirm", "y", "ஆம்", "உறுதி", "உறுதிப்படுத்து"].includes(input);
      const isCancel = ["cancel", "no", "n", "ரத்து", "இல்லை", "ரத்துசெய்"].includes(input);

      if (isConfirm) {
        try {
          // ✅ Save booking to MongoDB
          const booking = await createBooking({
            phone: phoneNumber,
            name: data.name,
            date: data.date,
            visitors: data.visitors,
            type: data.type,
            lang: bookingLang,
          });

          console.log("📦 NEW BOOKING SAVED:", booking._id, {
            phone: phoneNumber,
            name: data.name,
            date: data.date,
            visitors: data.visitors,
            type: data.type,
          });

          // Send confirmation message
          const response = resp.booking_received
            .replace("{name}", data.name)
            .replace("{date}", data.date)
            .replace("{visitors}", data.visitors)
            .replace("{type}", data.type);
          await sendTextMessage(phoneNumber, response);
        } catch (error) {
          console.error("❌ Failed to save booking:", error.message);
          await sendTextMessage(
            phoneNumber,
            bookingLang === "ta"
              ? "மன்னிக்கவும், முகப்பு சேமிப்பதில் பிரச்சனை. மீண்டும் முயற்சிக்கவும் அல்லது எங்களை போனில் தொடர்பு கொள்ளுங்கள். 📞"
              : "Sorry, there was an issue saving your booking. Please try again or call us. 📞"
          );
        }

        // Clear state
        await clearUserState(phoneNumber);
        return;
      } else if (isCancel) {
        await clearUserState(phoneNumber);
        await sendTextMessage(
          phoneNumber,
          bookingLang === "ta"
            ? "❌ முகப்பு ரத்துசெய்யப்பட்டது. மீண்டும் தொடங்க விரும்பினால் *மெனு* தட்டச்சு செய்யுங்கள். 🐚"
            : "❌ Booking cancelled. Type *menu* if you want to start over. 🐚"
        );
        return;
      } else {
        await sendTextMessage(
          phoneNumber,
          bookingLang === "ta"
            ? "உறுதிப்படுத்த *ஆம்* அல்லது மீண்டும் தொடங்க *ரத்துசெய்* தட்டச்சு செய்யுங்கள்:"
            : "Type *yes* to confirm or *cancel* to start over:"
        );
        return;
      }
    }

    default:
      await clearUserState(phoneNumber);
      await sendTextMessage(phoneNumber, resp.fallback);
      return;
  }
}

module.exports = { handleBookingFlow };
