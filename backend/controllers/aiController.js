const getAIResponse = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Message is required"
      });
    }

    const text = message.toLowerCase();

    let response =
      "I can help with emergency situations, travel safety, unsafe locations, being followed, and general personal-safety guidance.";

    if (
      text.includes("emergency") ||
      text.includes("danger") ||
      text.includes("help")
    ) {
      response =
        "🚨 If you are in immediate danger, activate NIDRA SOS and move to a crowded, well-lit location. Contact local emergency services if necessary.";
    } else if (
      text.includes("follow") ||
      text.includes("following") ||
      text.includes("stalking")
    ) {
      response =
        "🛡️ If someone is following you, avoid going directly home. Move to a crowded public place, contact someone you trust, and seek help from nearby security or police.";
    } else if (
      text.includes("journey") ||
      text.includes("travel")
    ) {
      response =
        "🧭 Before travelling, keep your phone charged, share your plans with a trusted person, prefer well-lit routes, and use NIDRA Journey monitoring.";
    } else if (
      text.includes("unsafe") ||
      text.includes("safe place")
    ) {
      response =
        "📍 Move toward a populated, well-lit area such as a shop, hospital, police station, or security desk. Avoid isolated locations.";
    }

    res.json({
      response
    });
  } catch (error) {
    console.error("AI response error:", error);

    res.status(500).json({
      message: "Unable to process AI request"
    });
  }
};

module.exports = {
  getAIResponse
};