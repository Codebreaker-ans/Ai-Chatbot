const OPENAI_API_KEY = "YOUR_OPENAI_API_KEY_HERE";
const MODEL = "gpt-4o-mini";

const messagesEl = document.getElementById("messages");
const userInput  = document.getElementById("userInput");
const sendBtn    = document.getElementById("sendBtn");
const clearBtn   = document.getElementById("clearBtn");

let history = [
  {
    role: "system",
    content: "You are a helpful, friendly AI assistant. Keep answers concise and clear.",
  },
];


function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function appendMessage(role, text) {
  const row    = document.createElement("div");
  row.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "bot" ? "🤖" : "🧑";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  row.appendChild(avatar);
  row.appendChild(bubble);
  messagesEl.appendChild(row);
  scrollToBottom();
  return bubble;
}

function showTyping() {
  const row    = document.createElement("div");
  row.className = "message bot";
  row.id = "typing-indicator";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = "🤖";

  const bubble = document.createElement("div");
  bubble.className = "bubble typing";
  bubble.innerHTML = "<span></span><span></span><span></span>";

  row.appendChild(avatar);
  row.appendChild(bubble);
  messagesEl.appendChild(row);
  scrollToBottom();
}

function removeTyping() {
  const el = document.getElementById("typing-indicator");
  if (el) el.remove();
}

function setLoading(loading) {
  sendBtn.disabled  = loading;
  userInput.disabled = loading;
}


async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  userInput.value = "";
  appendMessage("user", text);
  history.push({ role: "user", content: text });

  setLoading(true);
  showTyping();

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: history,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const data       = await response.json();
    const reply      = data.choices[0]?.message?.content?.trim() || "…";
    history.push({ role: "assistant", content: reply });

    removeTyping();
    appendMessage("bot", reply);
  } catch (err) {
    removeTyping();
    appendMessage("bot", `⚠️ Error: ${err.message}`);
  } finally {
    setLoading(false);
    userInput.focus();
  }
}


function clearChat() {
  history = [
    {
      role: "system",
      content: "You are a helpful, friendly AI assistant. Keep answers concise and clear.",
    },
  ];
  messagesEl.innerHTML = "";
  appendMessage("bot", "Hello, What can i help you today?");
}

sendBtn.addEventListener("click", sendMessage);
clearBtn.addEventListener("click", clearChat);

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});
