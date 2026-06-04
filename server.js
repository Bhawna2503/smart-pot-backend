require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./db/connect");
const sensorRoutes = require("./routes/sensorRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Log every request for debugging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use("/api/sensor", sensorRoutes);

app.get("/", (req, res) => {
  res.send("Smart Pot Backend Running");
});

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
  }
};

start();
