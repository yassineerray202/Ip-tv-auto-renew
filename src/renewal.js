
const { getExpiry, checkStream } = require("./checker");

async function renewChannel(channel, refreshProvider) {
  if (!channel || !channel.stream) {
    return {
      success: false,
      status: "NO_STREAM"
    };
  }

  const expiry = getExpiry(channel.stream);
  const now = Math.floor(Date.now() / 1000);

  if (!expiry || expiry > now) {
    return {
      success: true,
      status: "CURRENT",
      stream: channel.stream
    };
  }

  if (typeof refreshProvider !== "function") {
    return {
      success: false,
      status: "RENEWAL_NOT_CONFIGURED"
    };
  }

  try {
    const newUrl = await refreshProvider(channel);

    if (!newUrl || getExpiry(newUrl) <= now) {
      throw new Error("Invalid replacement URL");
    }

    const status = await checkStream(newUrl);

    if (status !== "AVAILABLE") {
      throw new Error("Replacement stream unavailable");
    }

    return {
      success: true,
      status: "RENEWED",
      stream: newUrl
    };
  } catch (error) {
    return {
      success: false,
      status: "RENEWAL_FAILED",
      error: error.message
    };
  }
}

module.exports = { renewChannel };
