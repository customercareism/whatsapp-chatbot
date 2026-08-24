/**
 * FAQ responses for India Seashell Museum
 * These are used for auto-replies when the bot recognizes common questions.
 */

const museumInfo = {
  name: "India Seashell Museum",
  tagline: "Asia's Largest Seashell Museum",
  location: {
    address: "East Coast Road, Mahabalipuram, Tamil Nadu 603104, India",
    googleMaps: "https://maps.google.com/?q=India+Seashell+Museum+Mahabalipuram",
    nearby: "Near Mamallapuram (Mahabalipuram), about 58 km from Chennai",
  },
  hours: {
    open: "9:00 AM",
    close: "7:30 PM",
    days: "Open all 7 days",
    holidays: "Open on all public holidays",
  },
  tickets: {
    adults: "₹150 per person",
    children: "₹100 per child (below 12 years)",
    group: "₹100 per person (groups of 20+)",
    school: "Special school tour packages available",
    free: "Free for children under 3 years",
  },
  contact: {
    phone: "+91 9876543210",
    email: "info@indiaseashellmuseum.com",
    website: "www.indiaseashellmuseum.com",
    whatsapp: "+91 9876543210",
  },
  exhibits: [
    "🦪 World's largest collection of seashells — over 40,000+ rare species",
    "🐚 Rare & endangered seashell species from around the world",
    "💎 Pearl exhibition — how pearls are formed naturally",
    "🐠 Marine life gallery with sea creatures",
    "🎬 3D theater showing ocean documentaries",
    "📦 Shell craft workshop — make your own shell art",
    "🛍️ Gift shop with shell jewelry, crafts & souvenirs",
  ],
  highlights: [
    "Over 40,000+ rare seashell species from 40+ countries",
    "Largest seashell museum in Asia",
    "Interactive pearl farming demonstration",
    "Shell craft making workshops for kids & adults",
    "Beautiful ocean-themed 3D theater experience",
  ],
  activities: [
    "Shell identification guided tours",
    "Pearl extraction experience",
    "Shell craft workshops",
    "Marine biology educational programs",
    "School & college educational visits",
  ],
  transport: {
    bus: "Frequent buses from Chennai CMBT to Mahabalipuram (route 108, 109)",
    train: "Nearest railway station: Chengalpattu (25 km)",
    car: "Well-connected via East Coast Road (ECR) from Chennai",
    parking: "Free parking available at the museum",
  },
};

const faqKeywords = {
  greetings: ["hi", "hello", "hey", "vanakkam", "good morning", "good evening", "good afternoon", "namaste", "start", "menu"],
  hours: ["timings", "timing", "hours", "open", "close", "time", "when", "what time", "schedule", "daily"],
  tickets: ["ticket", "price", "cost", "entry fee", "rate", "how much", "admission", "fee"],
  location: ["where", "location", "address", "direction", "map", "reach", "directions", "how to reach", "how to get"],
  exhibits: ["exhibit", "collection", "what to see", "displays", "gallery", "species", "shells", "attraction"],
  activities: ["activity", "activities", "workshop", "craft", "experience", "tour", "programs"],
  contact: ["contact", "phone", "call", "email", "reach you", "get in touch"],
  booking: ["book", "booking", "visit", "school visit", "group visit", "tour package", "reserve", "appointment"],
  pearl: ["pearl", "pearls", "pearl farm", "natural pearl", "cultured pearl"],
  gift: ["gift", "shop", "souvenir", "buy", "purchase", "store", "jewelry"],
};

const responses = {
  welcome: `🦪 *Welcome to India Seashell Museum!* 🐚

Asia's Largest Seashell Museum — home to over 40,000+ rare seashell species from 40+ countries!

How can I help you today? Just tap a button below 👇`,

  mainMenu: `📋 *Main Menu*

Here's what I can help you with:

1️⃣ ⏰ Museum Timings
2️⃣ 🎟️ Tickets & Pricing
3️⃣ 📍 Location & Directions
4️⃣ 🐚 What to See
5️⃣ 🎨 Activities & Workshops
6️⃣ 📅 Book a Visit
7️⃣ 💎 Pearl Info
8️⃣ 🛍️ Gift Shop
9️⃣ 📞 Contact Us
🔟 🤖 Ask Me Anything

Type a number or keyword to get info!`,

  timings: `⏰ *Museum Timings*

📅 Open: *All 7 days* (including public holidays)
🕐 Time: *9:00 AM to 7:30 PM*
💳 Entry closes at 6:30 PM

💡 Tip: Visit early morning for a peaceful experience!`,

  tickets: `🎟️ *Tickets & Pricing*

👨‍🦰 Adults: *₹150 per person*
🧒 Children (below 12): *₹100*
👨‍👩‍👧‍👦 Groups (20+): *₹100 per person*
🏫 School tours: *Special packages available*
👶 Kids under 3: *FREE*

Group discounts available! Want to *book a group visit*? 📅`,

  location: `📍 *Location & Directions*

📌 *India Seashell Museum*
East Coast Road, Mahabalipuram
Tamil Nadu 603104, India

🚗 *By Car:* Via East Coast Road (ECR) from Chennai — ~58 km, about 1.5 hours
🚌 *By Bus:* Route 108/109 from Chennai CMBT to Mahabalipuram
🚂 *By Train:* Nearest station — Chengalpattu (25 km)
🅿️ *Parking:* Free parking available

🗺️ ${museumInfo.location.googleMaps}`,

  exhibits: `🐚 *What to See at the Museum*

${museumInfo.exhibits.join("\n")}

*Over 40,000+ rare species!* The museum houses the largest seashell collection in Asia.

Would you like to *book a guided tour*? 🎫`,

  activities: `🎨 *Activities & Workshops*

${museumInfo.activities.join("\n")}

🏷️ *Shell Craft Workshop:* Create your own shell art — fun for all ages!
💎 *Pearl Extraction:* Watch the magic of pearl harvesting live!

Want to *book a visit*? Just type "book" 📅`,

  pearl: `💎 *Pearl Exhibition*

Discover the fascinating world of pearls!

🦪 How pearls form naturally inside oysters
🔬 The difference between natural & cultured pearls
🎯 Watch live pearl extraction demonstrations
💍 See beautiful pearl jewelry on display

Our pearl exhibition is one of the most popular attractions!

Want to learn more? Visit us! 📅`,

  gift: `🛍️ *Gift Shop*

Take home a piece of the ocean!

🐚 Shell jewelry & accessories
🎁 Shell crafts & home décor
🪸 Unique seashell souvenirs
📚 Educational books & guides
💎 Pearl jewelry collection

Open during museum hours. Perfect gifts for family & friends!`,

  contact: `📞 *Contact Us*

📱 Phone: ${museumInfo.contact.phone}
📧 Email: ${museumInfo.contact.email}
🌐 Website: ${museumInfo.contact.website}
💬 WhatsApp: ${museumInfo.contact.whatsapp}

We're happy to help! Feel free to ask anything 🐚`,

  booking_intro: `📅 *Book Your Visit*

Great choice! Let's plan your visit to India Seashell Museum.

Please tell me:
1️⃣ Your *name*
2️⃣ *Date* of visit (DD/MM/YYYY)
3️⃣ *Number of visitors*
4️⃣ *Type* (Individual / School Group / Corporate)

Just type your details and I'll arrange it! 🎫`,

  booking_received: `✅ *Booking Request Received!*

Thank you, {name}! 🙏

📋 *Booking Details:*
📅 Date: {date}
👥 Visitors: {visitors}
🎫 Type: {type}

Our team will contact you shortly to confirm your booking at *${museumInfo.contact.phone}*.

See you at the museum! 🐚🦪`,

  fallback: `🤖 I'm not sure I understand that.

Here are some things I can help with:
• Museum timings & tickets
• Location & directions
• What to see & do
• Book a visit
• Pearl info & gift shop
• General questions about seashells

Type *"menu"* to see all options, or ask me anything! 🐚`,

  ai_error: `Sorry, I'm having trouble understanding that right now. 😅

Please try one of these:
• Type *"menu"* for all options
• Ask about timings, tickets, location, etc.
• Call us at ${museumInfo.contact.phone}

We're here to help! 🐚`,
};

module.exports = { museumInfo, faqKeywords, responses };
