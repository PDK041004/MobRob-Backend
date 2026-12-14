const path = require("path");
const express = require("express");
const router = express.Router();

router.get("/{control-panel}", async (req, res) => {
   await res.status(200).sendFile(path.join(__dirname, "../../..", "frontend/src/index.html"));
});

module.exports = router;