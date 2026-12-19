const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const REQUESTS_FILE = path.join(DATA_DIR, "requests.json");
const EXPERTS_FILE = path.join(DATA_DIR, "experts.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(REQUESTS_FILE)) fs.writeFileSync(REQUESTS_FILE, "[]");

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function saveRequests(requests) {
  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(requests, null, 2));
}

app.get("/api/experts", (req, res) => {
  try {
    res.json(readJson(EXPERTS_FILE));
  } catch (error) {
    res.status(500).json({ message: "Could not load experts." });
  }
});

app.post("/api/requests", (req, res) => {
  const { farmerName, crop, problem, language } = req.body;
  if (!farmerName || !crop || !problem) {
    return res.status(400).json({ message: "Please enter your name, crop and problem." });
  }

  try {
    const experts = readJson(EXPERTS_FILE);
    const requests = readJson(REQUESTS_FILE);
    const matchingExpert = experts.find(expert =>
      expert.crops.some(item => item.toLowerCase() === crop.trim().toLowerCase())
    ) || experts[0];

    const request = {
      id: "UZK-" + Date.now(),
      farmerName: farmerName.trim(),
      crop: crop.trim(),
      problem: problem.trim(),
      language: language || "Tamil",
      expert: matchingExpert ? matchingExpert.name : "Not assigned",
      status: "Received",
      createdAt: new Date().toISOString()
    };

    requests.push(request);
    saveRequests(requests);
    res.status(201).json({ message: "Your request was submitted successfully.", request });
  } catch (error) {
    res.status(500).json({ message: "Could not save your request." });
  }
});

app.get("/api/requests/:id", (req, res) => {
  try {
    const requests = readJson(REQUESTS_FILE);
    const request = requests.find(item => item.id.toLowerCase() === req.params.id.toLowerCase());
    if (!request) return res.status(404).json({ message: "Request not found. Please check your ID." });
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: "Could not check request status." });
  }
});

app.listen(PORT, () => console.log(`Uzhavar Kural is running at http://localhost:${PORT}`));
