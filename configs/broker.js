const path = require("path");
const mqtt = require("mqtt");
const Telemetry = require(path.join(__dirname, "..", "models", "Telemetry"));
const State = require(path.join(__dirname, "..", "models", "State"));

/* <========== Client Info ==========> */
const clientId = "client" + Math.random().toString(16).substring(2, 8) // Randomly generated client ID (required for connection)
const mqttClient = mqtt.connect(process.env.MQTT_URL, {
  clientId,
// username,
// password,
});

/* <========== Topics Pattern ==========> */
const robotId = "r001";
const telemetryTopic = `robot/${robotId}/telemetry`;
const stateTopic = `robot/${robotId}/state`;

/* <========== MQTT Connection Callback ==========> */
mqttClient.on("connect", () => {
   console.log("Connected to MQTT broker at mqtt://broker.emqx.io:1883");
   // Subscribe to telemetry topic
   mqttClient.subscribe(telemetryTopic, { qos: 1 } , (err) => {
      if (err) {
         console.error("MQTT subscribe error:", err);
      } else {
         console.log("Subscribed to", telemetryTopic);
      }
   });

   // Subscribe To State Topic
   mqttClient.subscribe(stateTopic, { qos: 1 }, (err) => {
      if (err) {
         console.error("MQTT subscribe error:", err);
      } else {
         console.log("Subscribed to", stateTopic);
      }
   });
});

/* <========== MQTT Error Callback ==========> */
mqttClient.on("error", (err) => {
   console.error("MQTT connection error:", err);
   mqttClient.end();
});

/* <========== MQTT Reconnection Callback ==========> */
mqttClient.on("reconnect", () => {
   console.log("Reconnecting to MQTT broker...");
});

/* <========== MQTT Message Callback ==========> */
mqttClient.on("message", async (topic, payload) => {
   
   const tokens = topic.split('/');
   const robotId = tokens[1] || 'unknown';
   const type = tokens[2] || 'unknown';
   const info = payload.toString().split(';')

   // Create telemetry data object based on schema
   try {
      if(topic === telemetryTopic) {
         const data = await Telemetry.create({
            "robotId": robotId,
            "temperature": info[0],
            "humidity": info[1],
            "distance": info[2]
         });

         await console.log (`MQTT topic:${topic}{${payload.toString().trim()}}`);
         await console.log(`${type} data:`, data);

         // Emit to web clients
      } else if(topic === stateTopic) {
         const data = await State.create({
            "robotId": robotId,
            "autoPilot": info[0],
            "speed": info[1]
         });

         await console.log (`MQTT topic:${topic}{${payload.toString().trim()}}`);
         await console.log(`${type} data:`, data);
      }
   } catch (err) { console.error('MQTT message handler error', err); }
});

module.exports = mqttClient;