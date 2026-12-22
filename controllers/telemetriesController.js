const path = require("path");
const Telemetry = require(path.join(__dirname, "..", "models", "Telemetry"));

const getLatestTelemetry = async (req, res) => {
   const { robotId } = req.query;
   try {
      const latestTelemetry = await Telemetry.findOne({ robotId: robotId }).sort({ createdAt: -1 }).exec();
      res.status(200).json(latestTelemetry);
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error fetching latest telemetry" });
   }
};

const getAllTelemetries = async (req, res) => {
   const { robotId } = req.query;
   try {
      const telemetriesList = await Telemetry.find({ robotId: robotId }).sort({ createdAt: -1 }).exec();
      res.status(200).json(telemetriesList);
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error fetching telemetries" });
   }
};

module.exports = {
   getLatestTelemetry,
   getAllTelemetries
};