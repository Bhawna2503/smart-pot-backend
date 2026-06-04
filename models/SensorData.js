const mongoose = require("mongoose");

const sensorSchema = new mongoose.Schema({
  temperature: {
    type: Number,
    required: true,
  },
  humidity: {
    type: Number,
    required: true,
  },
  soilMoisture: {
    type: Number,
    required: true,
  },
  motorStatus: {
    type: String,
    default: "OFF",
  },
  waterLevel: {
    type: Number,
    default: null,
    min: 0,
    max: 100,
  },
  batteryLevel: {
    type: Number,
    default: null,
    min: 0,
    max: 100,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("SensorData", sensorSchema);