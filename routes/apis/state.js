const path = require("path");
const express = require("express");
const router = express.Router();
const statesController = require(path.join(__dirname, "..", "..", "controllers", "statesController.js"));

router.get("/get-latest", statesController.getLatestState);

module.exports = router;