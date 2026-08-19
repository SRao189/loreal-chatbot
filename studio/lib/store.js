import { create } from "zustand";
import { headlines, detectDomain, isRefusal, formatReply, escapeHtml } from "./text.js";
import { askAdvisor } from "./workerClient.js";

let nextId = 1;

function pulseRail(set) {
  [0, 1, 2, 3].forEach((step, index) => {
    setTimeout(() => set({ activeRailStep: step }), index * 180);
  });
}

export const useStudioStore = create((set, get) => ({
  mode: "idle",
  domain: "general",
  transcript: [],
  latestQuestion: "",
  isLoading: false,
  activeRailStep: 0,

  submit: async (question) => {
    if (get().isLoading) return;
    const trimmed = question.trim();
    if (!trimmed) return;

    const domain = detectDomain(trimmed);
    const userTurnId = nextId++;
    const assistantTurnId = nextId++;

    set((state) => ({
      mode: "thinking",
      domain,
      latestQuestion: trimmed,
      isLoading: true,
      transcript: [
        ...state.transcript,
        { id: userTurnId, role: "user", text: trimmed },
        { id: assistantTurnId, role: "assistant", text: "Diagnosing your request...", status: "thinking" },
      ],
    }));
    pulseRail(set);

    const conversationHistory = get()
      .transcript.filter((turn) => turn.id !== assistantTurnId)
      .map((turn) => ({ role: turn.role, content: turn.text }));

    const result = await askAdvisor(conversationHistory);

    if ("error" in result) {
      set((state) => ({
        mode: "refused",
        domain: "general",
        isLoading: false,
        transcript: state.transcript.map((turn) =>
          turn.id === assistantTurnId ? { ...turn, text: escapeHtml(result.error), status: "error" } : turn
        ),
      }));
      return;
    }

    const refused = isRefusal(result.reply);
    set((state) => ({
      mode: refused ? "refused" : "answering",
      domain: refused ? "general" : domain,
      isLoading: false,
      transcript: state.transcript.map((turn) =>
        turn.id === assistantTurnId ? { ...turn, text: formatReply(result.reply), status: undefined } : turn
      ),
    }));
  },
}));

export { headlines };
