// script.js
import { apiKey } from "./config.js";

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

window.onload = () => {
  const saveChat = localStorage.getItem("chatHistory");
  if (saveChat) chatBox.innerHTML = saveChat;
  chatBox.scrollTop = chatBox.scrollHeight;
};

function addMessage(message, className) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", className);
  msgDiv.textContent = message;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function showTyping() {
  const typingDiv = document.createElement("div");
  typingDiv.classList.add("message", "bot-message");
  typingDiv.textContent = "AI is typing...";
  chatBox.appendChild(typingDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
  return typingDiv;
}

async function getBotReplay(userMessage) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: userMessage }],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("API Error:", data);

      const code = data?.error?.code;
      const status = data?.error?.status;
      const msg = data?.error?.message;

      if (code === 503 || status === "UNAVAILABLE") {
        return "The model is overloaded or temporarily unavailable. Please try again later.";
      }
      if (code === 429 || status === "RESOURCE_EXHAUSTED") {
        return "You’ve hit the free-tier limit. Please slow down or check quota.";
      }
      if (code === 401 || code === 403) {
        return "API key invalid or not authorized. Check key & project settings.";
      }

      return msg || "Error calling the API.";
    }

    return (
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't get that."
    );
  } catch (error) {
    console.error("Fetch error:", error);
    return "Network error while contacting the API.";
  }
}

sendBtn.onclick = async () => {
  const message = userInput.value.trim();
  if (message === "") return;

  addMessage(message, "user-message");
  userInput.value = "";

  const typingDiv = showTyping();

  const botReplay = await getBotReplay(message);
  typingDiv.remove();
  addMessage(botReplay, "bot-message");

  localStorage.setItem("chatHistory", chatBox.innerHTML);
};

userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendBtn.click();
});
