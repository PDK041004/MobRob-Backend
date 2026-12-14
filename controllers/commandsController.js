const path = require("path")
const mqttClient = require(path.join(__dirname, "..", "configs", "broker.js"));
const Command = require(path.join(__dirname, "..", "models", "Command"));

const sendCommand = async (req, res) => {
   if(req.method !== "POST") {
      return res.status(405).json({ message: "Method not allowed" });
   }

   const { command, robotId } = req.body
   if(!command) {
      return res.status(400).json({ message: "Command is required" });
   }

   try {
      const newCommand = await Command.create({
         "robotId": robotId,
         "command": command
      });
      res.status(201).json({ message: `Command "${command}" sent to "${robotId}"` });

      const commandTopic = `robot/${robotId}/command`;

      mqttClient.publish(commandTopic, command, { qos: 1 }, (err) => {
         if(err) {
            console.error("Publish error", err);
         } else {
            console.log(`Published "${command}" to "${commandTopic}" topic`);
            console.log(newCommand);
         }
      });

   } catch (err) {
      res.status(500).json({
         code: 500,
         message: err.message
      });
   }
}

module.exports = {
   sendCommand
}