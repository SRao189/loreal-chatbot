import { test } from "node:test";
import assert from "node:assert/strict";
import { headlines, detectDomain, isRefusal, formatReply, escapeHtml } from "./text.js";

test("detectDomain matches skincare keywords", () => {
  assert.equal(detectDomain("What serum helps dry skin?"), "skincare");
});

test("detectDomain matches haircare keywords", () => {
  assert.equal(detectDomain("How do I fix frizz after color?"), "haircare");
});

test("detectDomain matches makeup keywords", () => {
  assert.equal(detectDomain("Best matte lipstick finish?"), "makeup");
});

test("detectDomain matches fragrance keywords", () => {
  assert.equal(detectDomain("Looking for a floral signature scent"), "fragrance");
});

test("detectDomain falls back to general", () => {
  assert.equal(detectDomain("What time is it in Paris?"), "general");
});

test("isRefusal detects the refusal phrasing", () => {
  assert.equal(isRefusal("I can only help with beauty topics."), true);
});

test("isRefusal returns false for a normal answer", () => {
  assert.equal(isRefusal("Try a hyaluronic acid serum morning and night."), false);
});

test("escapeHtml escapes all five reserved characters", () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#039;&lt;/a&gt;");
});

test("formatReply wraps a paragraph in <p> and bolds markdown", () => {
  assert.equal(formatReply("Use **retinol** at night."), "<p>Use <strong>retinol</strong> at night.</p>");
});

test("formatReply splits on double newlines into separate paragraphs", () => {
  assert.equal(formatReply("First.\n\nSecond."), "<p>First.</p><p>Second.</p>");
});

test("headlines has an entry for every domain", () => {
  for (const key of ["general", "skincare", "haircare", "makeup", "fragrance"]) {
    assert.equal(typeof headlines[key], "string");
  }
});
