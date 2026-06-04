const mongoose = require("mongoose");

const systemConfigSchema = new mongoose.Schema({
  plantLocation: {
    type: String,
    enum: ["indoor", "outdoor"],
    default: "indoor",
  },
});

module.exports = mongoose.model(
  "SystemConfig",
  systemConfigSchema
);