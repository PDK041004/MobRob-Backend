// const API_BASE = "http://localhost:8000";
const API_BASE = "https://mobrob-backend.onrender.com";

let allRecords = [];
const charts = {};

   const apiBaseInput = document.getElementById("apiBaseInput");
   const robotIdInput = document.getElementById("robotIdInput");
   const rangeSelect = document.getElementById("rangeSelect");
   const sortSelect = document.getElementById("sortSelect");
   const refreshBtn = document.getElementById("refreshBtn");
   const returnBtn = document.getElementById("returnBtn");
   const statusMessage = document.getElementById("statusMessage");

   function createLineChart(canvasId, label, color) {
   const ctx = document.getElementById(canvasId).getContext("2d");
   return new Chart(ctx, {
      type: "line",
      data: {
         labels: [],
         datasets: [{
         label,
         data: [],
         borderColor: color,
         backgroundColor: color + "22",
         borderWidth: 2,
         pointRadius: 2.5,
         tension: 0.25,
         fill: true
         }]
      },
      options: {
         responsive: true,
         maintainAspectRatio: false,
         interaction: { mode: "index", intersect: false },
         scales: {
         x: { ticks: { maxTicksLimit: 10 } }
         }
      }
   });
   }

   charts.temp = createLineChart("tempChart", "Temperature (°C)", "#d9381e");
   charts.humidity = createLineChart("humidityChart", "Humidity (%)", "#0969da");
   charts.distance = createLineChart("distanceChart", "Distance (cm)", "#1a7f37");

   function parseNumber(val) {
   const n = Number(val);
   return Number.isFinite(n) ? n : null;
   }

   function filterAndSortData(records, daysValue, sortOrder) {
   let filtered = [...records];

   if (daysValue !== "all") {
      const days = Number(daysValue);
      const cutoffMs = Date.now() - days * 24 * 60 * 60 * 1000;
      filtered = filtered.filter((item) => {
         const ts = new Date(item.createdAt || item.timestamp).getTime();
         return Number.isFinite(ts) && ts >= cutoffMs;
      });
   }

   filtered.sort((a, b) => {
      const timeA = new Date(a.createdAt || a.timestamp).getTime() || 0;
      const timeB = new Date(b.createdAt || b.timestamp).getTime() || 0;
      return sortOrder === "asc" ? timeA - timeB : timeB - timeA;
   });

   return filtered;
   }

   function updateSummary(items, daysValue) {
   document.getElementById("countStat").textContent = items.length;
   document.getElementById("rangeLabelStat").textContent =
      daysValue === "all" ? "All collected records" : `Last ${daysValue} days`;

   const temps = items.map((d) => parseNumber(d.temperature)).filter((v) => v !== null);
   const hums = items.map((d) => parseNumber(d.humidity)).filter((v) => v !== null);
   const dists = items.map((d) => parseNumber(d.distance)).filter((v) => v !== null);

   const avg = (arr) => (arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : "--");
   const max = (arr) => (arr.length ? Math.max(...arr).toFixed(1) : "--");
   const min = (arr) => (arr.length ? Math.min(...arr).toFixed(1) : "--");

   document.getElementById("tempStat").textContent =
      temps.length ? `${avg(temps)} / ${max(temps)}` : "--";
   document.getElementById("humidityStat").textContent =
      hums.length ? `${avg(hums)} / ${max(hums)}` : "--";
   document.getElementById("distanceStat").textContent =
      dists.length ? `${avg(dists)} / ${min(dists)}` : "--";
   }

   function updateCharts(items) {
   const labels = items.map((item) => {
      const date = new Date(item.createdAt || item.timestamp);
      return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleString();
   });

   charts.temp.data.labels = labels;
   charts.temp.data.datasets[0].data = items.map((d) => parseNumber(d.temperature));
   charts.temp.update();

   charts.humidity.data.labels = labels;
   charts.humidity.data.datasets[0].data = items.map((d) => parseNumber(d.humidity));
   charts.humidity.update();

   charts.distance.data.labels = labels;
   charts.distance.data.datasets[0].data = items.map((d) => parseNumber(d.distance));
   charts.distance.update();
   }

   function updateTable(items) {
   const tbody = document.getElementById("telemetryTableBody");
   if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="5">No telemetry records match this filter.</td></tr>`;
      return;
   }

   tbody.innerHTML = items.slice(0, 100).map((item) => {
      const dateStr = item.createdAt
         ? new Date(item.createdAt).toLocaleString()
         : "N/A";
      return `
         <tr>
         <td>${dateStr}</td>
         <td>${item.robotId ?? "-"}</td>
         <td>${item.temperature ?? "NaN"}</td>
         <td>${item.humidity ?? "NaN"}</td>
         <td>${item.distance ?? "NaN"}</td>
         </tr>
      `;
   }).join("");
   }

   function renderView() {
   const daysValue = rangeSelect.value;
   const sortOrder = sortSelect.value;
   const filtered = filterAndSortData(allRecords, daysValue, sortOrder);

   updateSummary(filtered, daysValue);
   updateCharts(filtered);
   updateTable(filtered);
   }

   async function fetchTelemetries() {
   const robotId = robotIdInput.value.trim();

   if (!API_BASE || !robotId) {
      statusMessage.textContent = "Please provide both Backend Base URL and Robot ID.";
      return;
   }

   statusMessage.textContent = "Loading telemetry data...";
   try {
      // Adjust path if your route is mounted at /telemetry/get-all or /telemetry
      const url = `${API_BASE}/telemetry/get-all?robotId=${encodeURIComponent(robotId)}`;
      const res = await fetch(url);
      if (!res.ok) {
         throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      allRecords = Array.isArray(data) ? data : [];
      statusMessage.textContent = `Loaded ${allRecords.length} total records for "${robotId}"`;
      renderView();
   } catch (err) {
      console.error(err);
      statusMessage.textContent = `Failed to load telemetry: ${err.message}`;
   }
   }

   rangeSelect.addEventListener("change", renderView);
   sortSelect.addEventListener("change", renderView);
   refreshBtn.addEventListener("click", fetchTelemetries);
   returnBtn.addEventListener("click", () => {
      location = "/";
   });

   fetchTelemetries();