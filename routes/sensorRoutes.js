/*const express = require("express");
const router = express.Router();
const {
  addSensorData,
  getSensorData,
} = require("../controllers/sensorController");

router.post("/", addSensorData);  // ESP32 POSTs here
router.get("/",  getSensorData);  // Flutter GETs here

module.exports = router;*/

const express = require("express");
const router = express.Router();
const {
  addSensorData,
  getSensorData,
  setPumpCommand,
  getPumpCommand,
  setPlantLocation,
  getPlantLocation,
} = require("../controllers/sensorController");

// ESP32 sends sensor data here (every 5 seconds)
router.post("/", addSensorData);

// Flutter fetches sensor history here
router.get("/", getSensorData);

// Flutter sends manual pump ON/OFF command here
// POST /api/sensor/pump  body: { "pumpCommand": "ON" or "OFF" }
router.post("/pump", setPumpCommand);

// ESP32 polls this to read the latest pump command from Flutter
// GET /api/sensor/pump-command → { "pumpCommand": "ON" or "OFF" or "AUTO" }
router.get("/pump-command", getPumpCommand);
router.post(
  "/plant-location",
  setPlantLocation
);

router.get(
  "/plant-location",
  getPlantLocation
);
module.exports = router;
