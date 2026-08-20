export const WORKER_ENDPOINTS = {
  local: "http://127.0.0.1:8787",
  production: "https://YOUR-CLOUDFLARE-WORKER.workers.dev",
};

export function getWorkerEndpoint() {
  const hostname = typeof window !== "undefined" ? window.location.hostname : "";
  return hostname === "127.0.0.1" || hostname === "localhost"
    ? WORKER_ENDPOINTS.local
    : WORKER_ENDPOINTS.production;
}

export async function askAdvisor(conversationHistory) {
  try {
    const response = await fetch(getWorkerEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationHistory.slice(-10) }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        error:
          "The secure atelier Worker did not respond. Check the Cloudflare Worker URL and secret configuration, then try again.",
      };
    }

    const data = await response.json();
    const reply = data.reply?.trim();
    if (!reply) return { error: "The advisor returned an empty response." };

    return { reply };
  } catch (error) {
    return {
      error:
        "The secure atelier Worker did not respond. Check the Cloudflare Worker URL and secret configuration, then try again.",
    };
  }
}
