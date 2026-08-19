const WORKER_ENDPOINTS = {
  local: "http://127.0.0.1:8787",
  production: "https://YOUR-CLOUDFLARE-WORKER.workers.dev",
};

const WORKER_ENDPOINT = location.hostname === "127.0.0.1" || location.hostname === "localhost"
  ? WORKER_ENDPOINTS.local
  : WORKER_ENDPOINTS.production;

const studio = document.querySelector("#studio");
const studioForm = document.querySelector("#studio-form");
const transcript = document.querySelector("#studio-transcript");
const userInput = document.querySelector("#user-input");
const sendButton = document.querySelector("#send-button");
const latestQuestion = document.querySelector("#latest-question");
const headline = document.querySelector("#studio-headline");
const railSteps = document.querySelectorAll(".studio-rail li");
const domainItems = document.querySelectorAll("[data-domain-option]");
const promptCards = document.querySelectorAll("[data-prompt]");

const headlines = {
  general: "What are we solving today.",
  skincare: "Skin. Diagnosed.",
  haircare: "Color. Considered.",
  makeup: "Finish. Decided.",
  fragrance: "Signature. Found.",
};

const conversationHistory = [];
let turn = 0;

studioForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = userInput.value.trim();
  if (!question) return;

  const domain = detectDomain(question);
  turn += 1;
  setStudioState("thinking", domain);
  showLatestQuestion(question);
  appendTurn("user", question);
  conversationHistory.push({ role: "user", content: question });
  userInput.value = "";
  setLoading(true);
  pulseRail();

  const assistantTurn = appendTurn("assistant", "Diagnosing your request...");
  assistantTurn.classList.add("is-thinking");

  try {
    const response = await fetch(WORKER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationHistory.slice(-10) }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Request failed with status ${response.status}`);
    }

    const data = await response.json();
    const answer = data.reply?.trim();
    if (!answer) throw new Error("The advisor returned an empty response.");

    assistantTurn.classList.remove("is-thinking");
    assistantTurn.innerHTML = formatReply(answer);
    conversationHistory.push({ role: "assistant", content: answer });
    setStudioState(isRefusal(answer) ? "refused" : "answering", isRefusal(answer) ? "general" : domain);
  } catch (error) {
    assistantTurn.classList.remove("is-thinking");
    assistantTurn.classList.add("is-error");
    assistantTurn.textContent =
      "The secure atelier Worker did not respond. Check the Cloudflare Worker URL and secret configuration, then try again.";
    setStudioState("refused", "general");
    console.error(error);
  } finally {
    setLoading(false);
  }
});

userInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    studioForm.requestSubmit();
  }
});

promptCards.forEach((card) => {
  card.addEventListener("click", () => {
    userInput.value = card.dataset.prompt;
    studioForm.requestSubmit();
  });
});

function appendTurn(role, content) {
  const turnElement = document.createElement("article");
  turnElement.className = `studio-turn ${role}`;
  turnElement.innerHTML = formatReply(content);
  transcript.append(turnElement);
  turnElement.scrollIntoView({ block: "nearest", behavior: "smooth" });
  return turnElement;
}

function setStudioState(mode, domain) {
  studio.dataset.mode = mode;
  studio.dataset.domain = domain;
  headline.textContent = headlines[domain] || headlines.general;

  domainItems.forEach((item) => {
    item.classList.toggle("is-active", item.dataset.domainOption === domain);
  });

  window.dispatchEvent(new CustomEvent("studio:domain", { detail: { domain, mode } }));
}

function pulseRail() {
  railSteps.forEach((step) => step.classList.remove("is-active"));
  railSteps.forEach((step, index) => {
    setTimeout(() => {
      railSteps.forEach((item) => item.classList.remove("is-active"));
      step.classList.add("is-active");
    }, index * 180);
  });
}

function detectDomain(text) {
  const value = text.toLowerCase();
  if (/(skin|serum|treatment|cleanser|moistur|spf|acne|dry|oily|sensitive|hyaluronic)/.test(value)) return "skincare";
  if (/(hair|color|colour|shampoo|conditioner|frizz|scalp|strand|blonde|brunette)/.test(value)) return "haircare";
  if (/(makeup|lipstick|foundation|mascara|blush|liner|shade|finish|gloss|matte)/.test(value)) return "makeup";
  if (/(fragrance|perfume|scent|signature|note|floral|amber|musk)/.test(value)) return "fragrance";
  return "general";
}

function showLatestQuestion(question) {
  latestQuestion.hidden = false;
  latestQuestion.textContent = `Latest brief: ${question}`;
}

function setLoading(isLoading) {
  sendButton.disabled = isLoading;
  userInput.disabled = isLoading;
  sendButton.textContent = isLoading ? "Refining" : "Send";
}

function isRefusal(answer) {
  return /only (able to )?(help|assist)|cannot help|can't help|beauty topics/i.test(answer);
}

function formatReply(text) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => {
      const escaped = escapeHtml(paragraph.trim());
      if (!escaped) return "";
      if (escaped.startsWith("### ")) {
        return `<p><strong>${formatInlineMarkdown(escaped.replace(/^###\s+/, ""))}</strong></p>`;
      }
      return `<p>${formatInlineMarkdown(escaped).replace(/\n/g, "<br>")}</p>`;
    })
    .join("");
}

function formatInlineMarkdown(value) {
  return value
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*\*/g, "");
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}
