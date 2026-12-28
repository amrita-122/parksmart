/**
 * Stands in for the Arduino: sends the same updates as bridge.js, no hardware needed.
 * The backend must be running.
 *
 *   node simulateSensor.js                 cars arrive and leave at random until Ctrl+C
 *   node simulateSensor.js 11 occupied     one car parks on spot 11
 *   node simulateSensor.js 11 available    the car on spot 11 leaves
 *   node simulateSensor.js 11 live         a live sensor on spot 11, with a heartbeat;
 *                                          type commands to park, leave, unplug and plug in
 */
const readline = require("readline");
const axios = require("axios");
require("dotenv").config();

const API_URL = process.env.BRIDGE_API_URL || "http://localhost:3000";
// Each step makes two requests; this stays well under the API's 600 per 15 minutes.
const STEP_MS = 8000;
const HEARTBEAT_MS = 5000; // the server calls a sensor silent after 12 seconds

if (!process.env.DEVICE_API_KEY) {
  console.error("DEVICE_API_KEY is not set in backend/.env; the backend will reject every update.");
  process.exit(1);
}

const describe = (err) => err.response?.data?.message || err.code || err.message;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const post = (path, body) =>
  axios.post(`${API_URL}/api/parking/${path}`, body, { headers: { "x-device-key": process.env.DEVICE_API_KEY } });

async function send(spotNumber, isAvailable) {
  const { data } = await post("update-status", { spotNumber, isAvailable });
  const note = data.ignored ? ` (ignored: ${data.reason})` : "";
  console.log(`Spot ${spotNumber}: ${isAvailable ? "car left" : "car arrived"}${note}`);
}

const parked = new Set(); // spots holding a car this script parked

async function step() {
  const { data: spots } = await axios.get(`${API_URL}/api/parking/all`);
  // Leave reserved spots alone: a car there could flag or end a real booking.
  const free = spots.filter((s) => s.isAvailable && !s.reservedBy).map((s) => s.spotNumber);

  // Keep at least half the spots free so there is always something to reserve.
  const canPark = free.length > spots.length / 2;
  if (canPark && (parked.size === 0 || Math.random() < 0.6)) {
    const spotNumber = pick(free);
    await send(spotNumber, false);
    parked.add(spotNumber);
  } else if (parked.size > 0) {
    const spotNumber = pick([...parked]);
    await send(spotNumber, true);
    parked.delete(spotNumber);
  }
}

async function runLoop() {
  let stopping = false;
  process.on("SIGINT", async () => {
    if (stopping) process.exit(1);
    stopping = true;
    console.log("\nStopping: freeing the spots this script filled...");
    for (const spotNumber of parked) {
      await send(spotNumber, true).catch((err) => console.error(`Spot ${spotNumber}: ${describe(err)}`));
    }
    process.exit(0);
  });

  console.log("Simulating cars. Press Ctrl+C to stop.");
  while (!stopping) {
    await step().catch((err) => console.error("Update failed:", describe(err)));
    await new Promise((resolve) => setTimeout(resolve, STEP_MS));
  }
}

const HELP = "Commands: o = car parks, a = car leaves, u = unplug sensor, p = plug back in, q = quit";

async function runLive(spotNumber) {
  let pluggedIn = true;
  let unsent = null; // what the sensor would have reported while unplugged

  const beat = () => post("heartbeat", { spotNumber });
  const report = (err) => console.error("Failed:", describe(err));

  await beat(); // fail now if the backend is down or the spot doesn't exist
  const timer = setInterval(() => {
    if (pluggedIn) beat().catch(report);
  }, HEARTBEAT_MS);

  console.log(`Sensor on spot ${spotNumber} is live, heartbeat every ${HEARTBEAT_MS / 1000}s.\n${HELP}`);

  const setCar = async (isAvailable) => {
    if (pluggedIn) return send(spotNumber, isAvailable);
    unsent = isAvailable;
    console.log("The sensor is unplugged, so the server was not told.");
  };

  const commands = {
    o: () => setCar(false),
    a: () => setCar(true),
    u: async () => {
      pluggedIn = false;
      console.log("Unplugged. The map should show \"No signal\" in about 10 to 15 seconds.");
    },
    p: async () => {
      pluggedIn = true;
      // Status before heartbeat, so the map never shows the outdated status as live.
      if (unsent !== null) await send(spotNumber, unsent);
      unsent = null;
      await beat();
      console.log("Plugged in. The map should recover straight away.");
    },
  };

  const input = readline.createInterface({ input: process.stdin });
  for await (const line of input) {
    const key = line.trim().toLowerCase();
    if (key === "q") break;
    if (Object.hasOwn(commands, key)) await commands[key]().catch(report);
    else if (key) console.log(HELP);
  }
  clearInterval(timer);
  input.close();
  console.log("Sensor stopped. The map will show \"No signal\" for this spot until it runs again.");
}

const [spotNumber, status] = process.argv.slice(2);
if (!spotNumber) {
  runLoop();
} else if (status === "live") {
  runLive(spotNumber).catch((err) => {
    console.error("Could not start:", describe(err));
    process.exit(1);
  });
} else if (status === "occupied" || status === "available") {
  send(spotNumber, status === "available").catch((err) => {
    console.error("Update failed:", describe(err));
    process.exit(1);
  });
} else {
  console.error("Usage: node simulateSensor.js [spotNumber occupied|available|live]");
  process.exit(1);
}
