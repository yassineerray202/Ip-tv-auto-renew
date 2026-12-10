
function extractHlsUrls(text) {
  if (typeof text !== "string") {
    return [];
  }

  const matches = text.match(
    /https?:\/\/[^\s"'<>]+\.m3u8(?:\?[^\s"'<>]*)?/gi
  ) || [];

  return [...new Set(matches)];
}

function validateStreamUrl(value) {
  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      url.pathname.toLowerCase().endsWith(".m3u8")
    );
  } catch {
    return false;
  }
}

module.exports = {
  extractHlsUrls,
  validateStreamUrl
};
