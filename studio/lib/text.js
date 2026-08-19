export const headlines = {
  general: "What are we solving today.",
  skincare: "Skin. Diagnosed.",
  haircare: "Color. Considered.",
  makeup: "Finish. Decided.",
  fragrance: "Signature. Found.",
};

export function detectDomain(text) {
  const value = text.toLowerCase();
  if (/(skin|serum|treatment|cleanser|moistur|spf|acne|dry|oily|sensitive|hyaluronic)/.test(value)) return "skincare";
  if (/(hair|color|colour|shampoo|conditioner|frizz|scalp|strand|blonde|brunette)/.test(value)) return "haircare";
  if (/(makeup|lipstick|foundation|mascara|blush|liner|shade|finish|gloss|matte)/.test(value)) return "makeup";
  if (/(fragrance|perfume|scent|signature|note|floral|amber|musk)/.test(value)) return "fragrance";
  return "general";
}

export function isRefusal(answer) {
  return /only (able to )?(help|assist)|cannot help|can't help|beauty topics/i.test(answer);
}

export function escapeHtml(value) {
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

export function formatInlineMarkdown(value) {
  return value.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*\*/g, "");
}

export function formatReply(text) {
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
