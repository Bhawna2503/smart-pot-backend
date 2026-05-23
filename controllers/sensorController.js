const SensorData = require("../models/SensorData");

const addSensorData = async (req, res) => {
  try {
    const data = await SensorData.create(req.body);

    res.status(201).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSensorData = async (req, res) => {
  try {
    const data = await SensorData.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addSensorData,
  getSensorData,
};