/**
 * Media library for India Seashell Museum WhatsApp Bot.
 *
 * These are publicly accessible image URLs sent alongside text responses.
 * Replace these with your own hosted images for production use.
 *
 * WhatsApp Cloud API supports:
 * - Image: link or media_id (uploaded via API)
 * - Video: link or media_id
 * - Document: link or media_id
 * - Audio: link or media_id
 *
 * For production, upload images to WhatsApp and use media_id for faster delivery.
 * For development, use public image URLs directly.
 */

const media = {
  // ── Welcome & Branding ────────────────────────────
  welcome: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Seashell_-_Flickr_-_Lip_Kee.jpg/1280px-Seashell_-_Flickr_-_Lip_Kee.jpg",
    caption: "🦪 Welcome to India Seashell Museum!",
  },

  // ── Museum Exhibits ───────────────────────────────
  exhibits: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Conus_geographus_%28geography_cone%29.jpg/1024px-Conus_geographus_%28geography_cone%29.jpg",
    caption: "🐚 Explore our world-class seashell collection — over 40,000+ rare species!",
  },

  // ── Pearl Exhibition ──────────────────────────────
  pearl: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Pinctada_margaritifera_with_pearl.jpg/1024px-Pinctada_margaritifera_with_pearl.jpg",
    caption: "💎 Discover the magic of natural pearls at our Pearl Exhibition!",
  },

  // ── Location & Directions ─────────────────────────
  location: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Mahabalipuram_shore_temple.jpg/1280px-Mahabalipuram_shore_temple.jpg",
    caption: "📍 We're located on East Coast Road, Mahabalipuram — near the famous Shore Temple!",
  },

  // ── Gift Shop ─────────────────────────────────────
  gift: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Cowrie_shells_used_as_money_in_Africa.jpg/1024px-Cowrie_shells_used_as_money_in_Africa.jpg",
    caption: "🛍️ Take home a piece of the ocean from our gift shop!",
  },

  // ── Shell Craft Workshop ──────────────────────────
  activities: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Decorated_seashells.jpg/1024px-Decorated_seashells.jpg",
    caption: "🎨 Join our shell craft workshops — create your own shell art!",
  },

  // ── Booking Confirmation ──────────────────────────
  booking: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Nautilus_pompilius_%28side%29.jpg/1024px-Nautilus_pompilius_%28side%29.jpg",
    caption: "📅 We can't wait to see you at the museum!",
  },

  // ── Museum Entrance / Exterior ────────────────────
  museum_entrance: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Museum_of_Natural_History_Seosan.jpg/1280px-Museum_of_Natural_History_Seosan.jpg",
    caption: "🏛️ India Seashell Museum — Asia's Largest Seashell Museum",
  },

  // ── Rare Shells ───────────────────────────────────
  rare_shells: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Harp_sp._-_Harpa_harpa.jpg/1024px-Harp_sp._-_Harpa_harpa.jpg",
    caption: "🦪 Some of the rarest seashells from 40+ countries around the world!",
  },

  // ── Marine Life ───────────────────────────────────
  marine_life: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Giant_clam.jpg/1024px-Giant_clam.jpg",
    caption: "🐠 Explore our marine life gallery — see giant clams and sea creatures!",
  },

  // ── Museum Interior ───────────────────────────────
  museum_interior: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Natural_History_Museum_at_Tampere_20191025.jpg/1280px-Natural_History_Museum_at_Tampere_20191025.jpg",
    caption: "🎬 Walk through our stunning 3D theater and ocean galleries!",
  },

  // ── Tickets & Pricing ─────────────────────────────
  tickets: {
    type: "image",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Scallop_shell_on_beach.jpg/1024px-Scallop_shell_on_beach.jpg",
    caption: "🎟️ Visit India Seashell Museum — Adults ₹150, Children ₹100, Groups ₹100/person",
  },
};

// ── Intent → Media mapping ──────────────────────────
// Which intents should include an image response
const intentMediaMap = {
  greetings: "welcome",
  exhibits: "exhibits",
  pearl: "pearl",
  location: "location",
  gift: "gift",
  activities: "activities",
  booking: "booking",
  tickets: "tickets",
};

// ── Tamil media captions ────────────────────────────
const mediaCaptionsTa = {
  welcome: "🦪 இந்திய சங்கு அருங்காட்சியகத்திற்கு வரவேற்கிறோம்!",
  exhibits: "🐚 எங்கள் உலகத் தரமான சங்கு தொகுப்பை ஆராயுங்கள் — 40,000+ அரிய இனங்கள்!",
  pearl: "💎 எங்கள் முத்து கண்காட்சியில் இயற்கை முத்துக்களின் மாயத்தை கண்டறியுங்கள்!",
  location: "📍 நாங்கள் மாமல்லபுரத்தில் உள்ளோம் — பிரபலமான கடற்கரை கோயிலுக்கு அருகில்!",
  gift: "🛍️ எங்கள் பரிசு கடையில் கடலின் ஒரு பகுதியை எடுத்துச் செல்லுங்கள்!",
  activities: "🎨 எங்கள் சங்கு கலை பட்டறைகளில் சேருங்கள்!",
  booking: "📅 அருங்காட்சியகத்தில் உங்களை சந்திக்க ஆவலாக உள்ளோம்!",
  tickets: "🎟️ இந்திய சங்கு அருங்காட்சியகத்தை பாருங்கள் — பெரியவர்கள் ₹150, குழந்தைகள் ₹100",
};

module.exports = { media, intentMediaMap, mediaCaptionsTa };
