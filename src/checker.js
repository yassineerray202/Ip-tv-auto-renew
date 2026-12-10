
const fs = require("fs");
const path = require("path");

const configPath = path.join(
  __dirname,
  "../channels/channels.json"
);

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

    if (status === 200 || status === 206) {
      return "AVAILABLE";
    }

    return `HTTP_${status}`;
  } catch {
    return "CONNECTION_ERROR";
  }
}

async function main() {
  const data = JSON.parse(
    fs.readFileSync(configPath, "utf8")
  );

  for (const channel of data.channels) {
    const status = await checkStream(channel.stream);

    console.log(`${channel.name}: ${status}`);
  }
}

main().catch(console.error);

module.exports = { getExpiry, checkStream };
