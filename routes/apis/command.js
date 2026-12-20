const express = require("express");
const router = express.Router();
const path = require("path");
const commandsController = require(path.join(__dirname, "..", "..", "controllers", "commandsController.js"));

router.route("/send-command")
   .post(commandsController.sendCommand);

module.exports = router;