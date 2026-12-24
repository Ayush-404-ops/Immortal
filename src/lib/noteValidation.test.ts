import { describe, expect, it } from "vitest";
import { NOTE_LIMITS, validateNoteSubmission } from "./noteValidation";

const NOW = 1_700_000_010_000;
const VALID_TIME = NOW - 5000;

describe("validateNoteSubmission", () => {
  it("accepts a valid note and defaults empty name to Anonymous", () => {
    const result = validateNoteSubmission(
      { name: "   ", message: "Clean portfolio layout!", renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result).toEqual({
      ok: true,
      data: { name: "Anonymous", message: "Clean portfolio layout!" },
    });
  });

  it("rejects empty or whitespace-only messages", () => {
    const result = validateNoteSubmission(
      { message: "   \t\n  ", renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result.ok).toBe(false);
  });

  it("rejects messages longer than 280 characters", () => {
    const result = validateNoteSubmission(
      { message: "a".repeat(NOTE_LIMITS.maxMessageLength + 1), renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result.ok).toBe(false);
  });

  it("rejects names longer than 40 characters", () => {
    const result = validateNoteSubmission(
      {
        name: "n".repeat(NOTE_LIMITS.maxNameLength + 1),
        message: "Hello",
        renderedAt: VALID_TIME,
      },
      { nowMs: NOW }
    );
    expect(result.ok).toBe(false);
  });

  it("strips control characters while keeping readable text", () => {
    const result = validateNoteSubmission(
      { name: "Ayush\u0000", message: "Hi\u0007 there\u001f!", renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result).toEqual({
      ok: true,
      data: { name: "Ayush", message: "Hi there!" },
    });
  });

  it("rejects links when link rule is enabled", () => {
    const urls = [
      "Visit https://example.com today",
      "Check www.spam-site.org",
      "go to mydomain.com now",
    ];
    for (const message of urls) {
      const result = validateNoteSubmission(
        { message, renderedAt: VALID_TIME },
        { nowMs: NOW, rejectLinks: true }
      );
      expect(result.ok).toBe(false);
    }
  });

  it("rejects submissions when the honeypot field is filled", () => {
    const result = validateNoteSubmission(
      { message: "Nice site", website: "http://bot.example", renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result.ok).toBe(false);
  });

  it("rejects submissions sent less than 3 seconds after render", () => {
    const result = validateNoteSubmission(
      { message: "Too fast", renderedAt: NOW - 1000 },
      { nowMs: NOW }
    );
    expect(result.ok).toBe(false);
  });

  it("rejects messages matching the editable blocklist", () => {
    const result = validateNoteSubmission(
      { message: "Check out this crypto giveaway!", renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result.ok).toBe(false);
  });

  it("keeps <script> payloads as plain text so React renders them safely escaped", () => {
    const result = validateNoteSubmission(
      { message: '<script>alert("x")</script>', renderedAt: VALID_TIME },
      { nowMs: NOW }
    );
    expect(result).toEqual({
      ok: true,
      data: {
        name: "Anonymous",
        message: '<script>alert("x")</script>',
      },
    });
  });
});
