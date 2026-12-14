const path = require("path");
const State = require(path.join(__dirname, "..", "models", "State"));

const getLatestState = async (req, res) => {
   const { robotId } = req.query;
   try {
      const latestState = await State.findOne({ robotId: robotId }).sort({ createdAt: -1 }).exec();
      res.status(200).json(latestState);
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error fetching latest state" });
   }
};

module.exports = {
   getLatestState
};