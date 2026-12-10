
function getExpiry(url) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const expiry = parsed.searchParams.get("e");
    return expiry ? Number(expiry) : null;
  } catch {
    return null;
  }
}

async function checkStream(url) {
  if (!url) return "NO_STREAM_URL";

  const expiry = getExpiry(url);

  if (expiry && expiry <= Math.floor(Date.now() / 1000)) {
    return "EXPIRED";
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-0" },
      signal: AbortSignal.timeout(10000)
    });

    const status = response.status;
    await response.body?.cancel();

    return status === 200 || status === 206
      ? "AVAILABLE"
      : `HTTP_${status}`;
  } catch {
    return "CONNECTION_ERROR";
  }
}

module.exports = { getExpiry, checkStream };
