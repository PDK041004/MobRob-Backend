const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const telemetrySchema = new Schema({
      robotId: {
      type: String,
      required: true
   },
   temperature: {
      type: String,
      required: true,
      default: "NaN"
   },
   humidity: {
      type: String,
      required: true,
      default: "NaN"
   },
   distance: {
      type: String,
      required: true,
      default: "NaN"
   }
}, {timestamps: true});

module.exports = mongoose.model("Telemetry", telemetrySchema);