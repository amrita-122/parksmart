const { ParkingSpot } = require("../models/parking_db");
const { getIO } = require("../socket");

// Sensors send a heartbeat every 5 seconds, so this allows two missed beats.
const SILENT_AFTER_MS = 12 * 1000;
const CHECK_EVERY_MS = 2 * 1000;

// Marks sensors that have stopped talking and tells every connected map.
// Only spots that have sent a heartbeat are watched: a sensor that only reports
// changes is normally quiet, so its silence means nothing.
async function markSilentSensors(now = Date.now()) {
  const overdue = {
    sensorMonitored: true,
    sensorSilent: { $ne: true },
    sensorLastSeen: { $lt: new Date(now - SILENT_AFTER_MS) },
  };
  const spots = await ParkingSpot.find(overdue);
  for (const { _id } of spots) {
    // Re-check in the write itself: a heartbeat may have arrived since the read.
    const silent = await ParkingSpot.findOneAndUpdate({ ...overdue, _id }, { sensorSilent: true }, { new: true });
    if (silent) getIO().emit("spot:updated", silent);
  }
}

function startSensorWatch() {
  let running = false;
  return setInterval(async () => {
    if (running) return;
    running = true;
    try {
      await markSilentSensors();
    } catch (error) {
      console.error("Sensor check failed:", error.message);
    } finally {
      running = false;
    }
  }, CHECK_EVERY_MS);
}

module.exports = { SILENT_AFTER_MS, markSilentSensors, startSensorWatch };
