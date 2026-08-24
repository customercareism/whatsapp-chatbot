const axios = require("axios");

const WHATSAPP_API_URL = "https://graph.facebook.com/v18.0";
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

/**
 * Internal: send a message payload via WhatsApp Cloud API
 */
async function sendMessage(payload) {
  try {
    await axios.post(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        ...payload,
      },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );
    return true;
  } catch (error) {
    console.error(`❌ WhatsApp API error:`, error.response?.data || error.message);
    return false;
  }
}

/**
 * Send a text message
 */
async function sendTextMessage(to, text) {
  const ok = await sendMessage({
    to,
    type: "text",
    text: { preview_url: false, body: text },
  });
  if (ok) console.log(`✅ Text sent to ${to}`);
  return ok;
}

/**
 * Send an image by URL with optional caption
 */
async function sendImageMessage(to, imageUrl, caption) {
  const image = { link: imageUrl };
  if (caption) image.caption = caption;

  const ok = await sendMessage({
    to,
    type: "image",
    image,
  });
  if (ok) console.log(`✅ Image sent to ${to}`);
  return ok;
}

/**
 * Send an image by WhatsApp media ID (pre-uploaded)
 */
async function sendImageById(to, mediaId, caption) {
  const image = { id: mediaId };
  if (caption) image.caption = caption;

  const ok = await sendMessage({
    to,
    type: "image",
    image,
  });
  if (ok) console.log(`✅ Image (by ID) sent to ${to}`);
  return ok;
}

/**
 * Send a video by URL with optional caption
 */
async function sendVideoMessage(to, videoUrl, caption) {
  const video = { link: videoUrl };
  if (caption) video.caption = caption;

  const ok = await sendMessage({
    to,
    type: "video",
    video,
  });
  if (ok) console.log(`✅ Video sent to ${to}`);
  return ok;
}

/**
 * Send a document by URL
 */
async function sendDocumentMessage(to, docUrl, filename, caption) {
  const document = { link: docUrl, filename };
  if (caption) document.caption = caption;

  const ok = await sendMessage({
    to,
    type: "document",
    document,
  });
  if (ok) console.log(`✅ Document sent to ${to}`);
  return ok;
}

/**
 * Send an audio message (opus/mp3)
 */
async function sendAudioMessage(to, audioUrl) {
  const ok = await sendMessage({
    to,
    type: "audio",
    audio: { link: audioUrl },
  });
  if (ok) console.log(`✅ Audio sent to ${to}`);
  return ok;
}

/**
 * Send an interactive button message
 */
async function sendButtonMessage(to, text, buttons) {
  const ok = await sendMessage({
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text },
      action: {
        buttons: buttons.map((btn) => ({
          type: "reply",
          reply: { id: btn.id, title: btn.title },
        })),
      },
    },
  });
  if (ok) console.log(`✅ Buttons sent to ${to}`);
  return ok;
}

/**
 * Send a list message (menu)
 */
async function sendListMessage(to, title, body, buttonText, sections) {
  const ok = await sendMessage({
    to,
    type: "interactive",
    interactive: {
      type: "list",
      header: { type: "text", title },
      body: { text: body },
      action: {
        button: buttonText,
        sections,
      },
    },
  });
  if (ok) console.log(`✅ List sent to ${to}`);
  return ok;
}

/**
 * Send a location message
 */
async function sendLocationMessage(to, latitude, longitude, name, address) {
  const ok = await sendMessage({
    to,
    type: "location",
    location: { latitude, longitude, name, address },
  });
  if (ok) console.log(`✅ Location sent to ${to}`);
  return ok;
}

/**
 * Upload a media file to WhatsApp and get a media_id.
 * Use this to convert URLs to media_ids for faster delivery.
 */
async function uploadMedia(mediaUrl, mimeType) {
  try {
    // Download the file first
    const response = await axios.get(mediaUrl, { responseType: "arraybuffer" });
    const FormData = require("form-data");
    const form = new FormData();
    form.append("file", Buffer.from(response.data), {
      filename: "image.jpg",
      contentType: mimeType || "image/jpeg",
    });
    form.append("messaging_product", "whatsapp");
    form.append("type", mimeType || "image/jpeg");

    const result = await axios.post(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/media`,
      form,
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          ...form.getHeaders(),
        },
      }
    );

    console.log(`✅ Media uploaded: ${result.data.id}`);
    return result.data.id;
  } catch (error) {
    console.error(`❌ Media upload failed:`, error.response?.data || error.message);
    return null;
  }
}

/**
 * Download a media file by media_id (to access user-sent images, etc.)
 */
async function getMediaUrl(mediaId) {
  try {
    const result = await axios.get(
      `${WHATSAPP_API_URL}/${mediaId}`,
      {
        headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
      }
    );
    return result.data.url;
  } catch (error) {
    console.error(`❌ Get media URL failed:`, error.response?.data || error.message);
    return null;
  }
}

/**
 * Download media content by URL
 */
async function downloadMedia(mediaUrl) {
  try {
    const result = await axios.get(mediaUrl, {
      headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
      responseType: "arraybuffer",
    });
    return Buffer.from(result.data);
  } catch (error) {
    console.error(`❌ Download media failed:`, error.message);
    return null;
  }
}

module.exports = {
  sendTextMessage,
  sendImageMessage,
  sendImageById,
  sendVideoMessage,
  sendDocumentMessage,
  sendAudioMessage,
  sendButtonMessage,
  sendListMessage,
  sendLocationMessage,
  uploadMedia,
  getMediaUrl,
  downloadMedia,
};
