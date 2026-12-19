const languageSelect = document.getElementById("language");
const problemForm = document.getElementById("problemForm");
const message = document.getElementById("message");
const guidance = document.getElementById("guidance");
const expertList = document.getElementById("expertList");
const trackingResult = document.getElementById("trackingResult");
let latestGuidance = "";

languageSelect.addEventListener("change", () => {
  const isTamil = languageSelect.value === "ta-IN";
  document.getElementById("welcomeTitle").textContent = isTamil ? "வணக்கம் விவசாயி!" : "Welcome, Farmer!";
  document.getElementById("welcomeText").textContent = isTamil
    ? "உங்கள் விவசாயப் பிரச்சினைகளைப் பகிர்ந்து நிபுணர்களுடன் இணையுங்கள்."
    : "Share your farming problems and connect with agricultural experts.";
  document.getElementById("problemTitle").textContent = isTamil
    ? "உங்கள் பயிர் பிரச்சினையைப் பதிவு செய்யுங்கள்" : "Submit Your Crop Problem";
});

document.getElementById("voiceButton").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    message.textContent = "Voice recognition is not supported in this browser. Try Chrome.";
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = languageSelect.value;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  message.textContent = "Listening... Please speak now.";
  recognition.onresult = event => {
    const spokenText = event.results[0][0].transcript;
    const problemField = document.getElementById("problem");
    problemField.value = problemField.value ? problemField.value + " " + spokenText : spokenText;
    message.textContent = "Your voice input was added.";
  };
  recognition.onerror = () => { message.textContent = "Voice input failed. Please try again or type your problem."; };
  recognition.onend = () => {
    if (message.textContent === "Listening... Please speak now.") message.textContent = "Voice input ended.";
  };
  recognition.start();
});

document.getElementById("speakButton").addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    message.textContent = "Speech output is not supported in this browser.";
    return;
  }
  if (!latestGuidance) latestGuidance = guidance.textContent;
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(latestGuidance);
  speech.lang = languageSelect.value;
  window.speechSynthesis.speak(speech);
});

async function loadExperts() {
  try {
    const response = await fetch("/api/experts");
    if (!response.ok) throw new Error("Could not load experts");
    const experts = await response.json();
    expertList.replaceChildren();
    experts.forEach(expert => {
      const card = document.createElement("div");
      card.className = "expert-card";
      const name = document.createElement("h3");
      name.textContent = expert.name;
      const specialization = document.createElement("p");
      specialization.textContent = "Specialization: " + expert.specialization;
      const location = document.createElement("p");
      location.textContent = "Location: " + expert.location;
      const experience = document.createElement("p");
      experience.textContent = "Experience: " + expert.experience;
      card.append(name, specialization, location, experience);
      expertList.appendChild(card);
    });
  } catch (error) {
    expertList.textContent = "Unable to load experts. Please start the server.";
  }
}

problemForm.addEventListener("submit", async event => {
  event.preventDefault();
  const farmerName = document.getElementById("farmerName").value.trim();
  const crop = document.getElementById("crop").value.trim();
  const problem = document.getElementById("problem").value.trim();
  if (!farmerName || !crop || !problem) {
    message.textContent = "Please fill in all the fields.";
    return;
  }
  message.textContent = "Submitting your request...";
  try {
    const response = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        farmerName, crop, problem,
        language: languageSelect.value === "ta-IN" ? "Tamil" : "English"
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Submission failed.");
    const request = result.request;
    message.textContent = "Request submitted! Your ID is " + request.id;
    latestGuidance = "Your request has been received. Your assigned sample expert is " +
      request.expert + ". Your request ID is " + request.id + ". Please wait for follow-up.";
    guidance.textContent = latestGuidance;
    document.getElementById("requestId").value = request.id;
    problemForm.reset();
  } catch (error) {
    message.textContent = error.message;
  }
});

document.getElementById("trackButton").addEventListener("click", async () => {
  const requestId = document.getElementById("requestId").value.trim();
  if (!requestId) {
    trackingResult.textContent = "Please enter your request ID.";
    return;
  }
  trackingResult.textContent = "Checking your request...";
  try {
    const response = await fetch("/api/requests/" + encodeURIComponent(requestId));
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Request not found.");
    trackingResult.textContent = "Request ID: " + result.id + " | Crop: " + result.crop +
      " | Expert: " + result.expert + " | Status: " + result.status;
  } catch (error) {
    trackingResult.textContent = error.message;
  }
});

loadExperts();