const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const themeToggle = document.getElementById("theme-toggle");

let conversationHistory = [];
const savedTheme = localStorage.getItem("calmmind-theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
} else {
  themeToggle.textContent = "🌙";
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("calmmind-theme", isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
});

appendMessage(
  "bot",
  "Hi, I’m CalmMind. I’m here to listen and support you. Tell me what’s been on your mind today.",
);

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  conversationHistory.push({ role: "user", text: userMessage });
  input.value = "";
  input.disabled = true;
  form.querySelector("button").disabled = true;

  const thinkingMessageElement = appendMessage("bot", "Thinking...");
  thinkingMessageElement.classList.add("thinking");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.result || typeof data.result !== "string") {
      throw new Error("No response received");
    }

    const aiMessage = formatReadableText(data.result);
    thinkingMessageElement.textContent = aiMessage;
    conversationHistory.push({ role: "model", text: data.result });
  } catch (error) {
    console.error("Error:", error);

    const errorMessage = error.message.includes("Server error")
      ? "Failed to get response from server."
      : "Sorry, no response received.";

    thinkingMessageElement.textContent = errorMessage;
    thinkingMessageElement.classList.add("error");
  } finally {
    input.disabled = false;
    form.querySelector("button").disabled = false;
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function formatReadableText(text) {
  return String(text)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[-*+]\s+/gm, "• ")
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
