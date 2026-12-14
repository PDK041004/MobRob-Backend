require("dotenv").config();
const path = require("path");
const express = require("express");
const app = express();
const cors = require("cors")
const corsOptions = require(path.join(__dirname, "configs", "corsOptions"));
require(path.join(__dirname, "configs", "broker"));
const mongoose = require("mongoose");
const connection = require(path.join(__dirname, "configs", "database"));
const telemetry = require(path.join(__dirname, "models", "Telemetry"));
const port = 8000;

//Database connection
connection();

//Middlewares
app.use(cors(corsOptions));
app.use(express.urlencoded({extended: false}));
app.use(express.json());

//Static files
app.use("/", express.static(path.join(__dirname, "views")));
app.use("/public", express.static(path.join(__dirname, "../..", "frontend/src/style_sheets/plain.css")));

app.use("/", require(path.join(__dirname, "routes", "root")));

app.use("/commands", require(path.join(__dirname, "routes", "api", "command")));

app.use("/telemetry", require(path.join(__dirname, "routes", "api", "telemetry")));

app.use("/state", require(path.join(__dirname, "routes", "api", "state")));

app.all("{*all}", (req, res) => {
   res.status(404);
   if(req.accepts('html')) {
      res.sendFile(path.join(__dirname, "../..", "frontend/src/views/not_found.html"));
   }
});

mongoose.connection.once("open", () => {
   app.listen(port, () => {
      console.log(`Server is listening at: http://localhost:${port}/control-panel`);
   });
})
//_