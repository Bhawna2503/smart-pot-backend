const SensorData = require("../models/SensorData");
const SystemConfig = require("../models/SystemConfig");
// ── In-memory pump command store ──────────────────────────────
// "AUTO"  = ESP32 decides based on moisture threshold
// "ON"    = Flutter manually turned pump on
// "OFF"   = Flutter manually turned pump off
let currentPumpCommand = "AUTO";
let pumpCommandExpiresAt = null; // manual commands expire after 60 seconds

// ── POST /api/sensor — ESP32 sends sensor data ────────────────
const addSensorData = async (req, res) => {
  try {
    const {
      temperature,
      humidity,
      soilMoisture,
      motorStatus,
      waterLevel,
      batteryLevel,
    } = req.body;

    const data = await SensorData.create({
      temperature,
      humidity,
      soilMoisture,
      motorStatus: motorStatus || "OFF",
      waterLevel: waterLevel ?? null,
      batteryLevel: batteryLevel ?? null,
    });

    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ── GET /api/sensor — Flutter fetches history ─────────────────
const getSensorData = async (req, res) => {
  try {
    const data = await SensorData.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ── POST /api/sensor/pump — Flutter sets manual pump command ──
// Body: { "pumpCommand": "ON" | "OFF" | "AUTO" }
const setPumpCommand = async (req, res) => {
  try {
    const { pumpCommand } = req.body;

    if (!["ON", "OFF", "AUTO"].includes(pumpCommand)) {
      return res.status(400).json({
        success: false,
        error: 'pumpCommand must be "ON", "OFF", or "AUTO"',
      });
    }

    currentPumpCommand = pumpCommand;

    // Manual ON/OFF commands expire after 60 seconds → revert to AUTO
    // This prevents the pump being stuck ON forever if app crashes
    if (pumpCommand !== "AUTO") {
      pumpCommandExpiresAt = Date.now() + 60_000; // 60 seconds
    } else {
      pumpCommandExpiresAt = null;
    }

    console.log(`Pump command set to: ${pumpCommand}`);
    res.status(200).json({ success: true, pumpCommand });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ── GET /api/sensor/pump-command — ESP32 polls this ──────────
// ESP32 reads this every 5 seconds to know what to do with the pump
const getPumpCommand = async (req, res) => {
  try {
    // Check if manual command has expired — revert to AUTO
    if (
      pumpCommandExpiresAt !== null &&
      Date.now() > pumpCommandExpiresAt
    ) {
      console.log("Pump command expired — reverting to AUTO");
      currentPumpCommand = "AUTO";
      pumpCommandExpiresAt = null;
    }

    res.status(200).json({
      success: true,
      pumpCommand: currentPumpCommand,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const setPlantLocation = async (req, res) => {
  try {
    const { plantLocation } = req.body;

    if (!["indoor", "outdoor"].includes(plantLocation)) {
      return res.status(400).json({
        success: false,
        error: "Invalid plant location",
      });
    }

    let config = await SystemConfig.findOne();

    if (!config) {
      config = await SystemConfig.create({
        plantLocation,
      });
    } else {
      config.plantLocation = plantLocation;
      await config.save();
    }

    res.status(200).json({
      success: true,
      plantLocation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const getPlantLocation = async (req, res) => {
  try {
    let config = await SystemConfig.findOne();

    if (!config) {
      config = await SystemConfig.create({
        plantLocation: "indoor",
      });
    }

    res.status(200).json({
      success: true,
      plantLocation: config.plantLocation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  addSensorData,
  getSensorData,
  setPumpCommand,
  getPumpCommand,
  setPlantLocation,
  getPlantLocation,
};

