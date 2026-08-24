/**
 * Verify the WhatsApp webhook subscription.
 * Meta sends a GET request with hub.mode, hub.verify_token, and hub.challenge.
 */
function verifyWebhook(req, res) {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
    console.log("✅ Webhook verified successfully!");
    res.status(200).send(challenge);
  } else {
    console.error("❌ Webhook verification failed. Token mismatch.");
    res.sendStatus(403);
  }
}

module.exports = { verifyWebhook };
