import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { formatCountdown } from "../features.js";

describe("Feature 5: Daily special with countdown", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-06T19:55:00+08:00"));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("formats hours and minutes remaining (e.g., 2 h 5 min)", () => {
        expect(formatCountdown("2026-12-06T22:00:00+08:00")).toBe("2 h 5 min");
    });

    it("handles under 1 minute remaining (edge case)", () => {
        expect(formatCountdown("2026-12-06T19:55:45+08:00")).toBe("Under 1 min");
    });

    it("handles a daily special that has already ended (edge case)", () => {
        expect(formatCountdown("2026-12-06T18:00:00+08:00")).toBe(
        "This daily special has ended.",
        );
    });
});
