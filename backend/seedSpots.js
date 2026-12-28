/**
 * Adds demo parking spots (UFV Abbotsford and one lot in Chilliwack).
 * Run: node seedSpots.js
 * Safe to re-run: spots whose number already exists are left untouched.
 */
const mongoose = require("mongoose");
const { ParkingSpot } = require("./models/parking_db");
require("dotenv").config();

// UFV lot positions are from OpenStreetMap; lot C is on Evans Road, Chilliwack.
// The individual spots are illustrative.
const LOTS = [
  { lotNumber: "4", lat: 49.0303414, lng: -122.2858621, spots: ["11", "12"] },
  { lotNumber: "6", lat: 49.0294453, lng: -122.2843635, spots: ["21", "22"] },
  { lotNumber: "8", lat: 49.028801, lng: -122.2824995, spots: ["31", "32"] },
  { lotNumber: "10", lat: 49.0271761, lng: -122.2844921, spots: ["41", "42"] },
  { lotNumber: "C", lat: 49.1474647, lng: -121.9764312, spots: ["51", "52", "53"] },
];

// About 8 m between neighbours, so the pins don't sit on top of each other.
const SPOT_GAP_LNG = 0.00011;

async function seedSpots() {
  await mongoose.connect(process.env.MongoDB_URL);

  for (const { lotNumber, lat, lng, spots } of LOTS) {
    for (const [i, spotNumber] of spots.entries()) {
      const result = await ParkingSpot.updateOne(
        { spotNumber },
        { $setOnInsert: { lotNumber, lat, lng: lng + i * SPOT_GAP_LNG } },
        { upsert: true, setDefaultsOnInsert: true }
      );
      console.log(`${result.upsertedCount ? "Added" : "Already exists"}: lot ${lotNumber}, spot ${spotNumber}`);
    }
  }

  await mongoose.disconnect();
}

seedSpots().catch((err) => { console.error(err.message); process.exit(1); });
