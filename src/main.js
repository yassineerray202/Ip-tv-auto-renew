
const fs = require("fs");
const path = require("path");

const { checkStream } = require("./checker");

const ROOT = path.join(__dirname, "..");
const CONFIG = path.join(ROOT, "channels/channels.json");
const OUTPUT = path.join(ROOT, "output/channels.m3u");

async function main() {
  const data = JSON.parse(
    fs.readFileSync(CONFIG, "utf8")
  );

  const playlist = ["#EXTM3U"];

  for (const channel of data.channels) {
    const status = await checkStream(channel.stream);

    channel.status = status;

    console.log(`${channel.name}: ${status}`);

    if (channel.stream && status === "AVAILABLE") {
      playlist.push(`#EXTINF:-1,${channel.name}`);
      playlist.push(channel.stream);
    }
  }

  fs.writeFileSync(
    OUTPUT,
    playlist.join("\n") + "\n"
  );

  fs.writeFileSync(
    CONFIG,
    JSON.stringify(data, null, 2) + "\n"
  );

  console.log("Playlist generated successfully.");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
