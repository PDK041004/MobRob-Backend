const path = require("path");
const express = require("express");
const router = express.Router();

router.get("/", async (req, res) => {
   await res.status(200).sendFile(path.join(__dirname, "../", "views/index.html"));
});

router.get("/analitics", async (req, res) => {
   await res.status(200).sendFile(path.join(__dirname, "../", "views/analitics.html"));
});

module.exports = router;