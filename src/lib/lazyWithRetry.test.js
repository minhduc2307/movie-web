import { afterEach, describe, expect, it, vi } from "vitest";
import {
    importWithRetry,
    isChunkLoadError,
    reloadOnceForChunkRecovery,
} from "./lazyWithRetry";

describe("lazyWithRetry", () => {
    afterEach(() => {
        window.sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("detects Safari MIME, Chrome dynamic import, and Vite chunk errors", () => {
        expect(
            isChunkLoadError(new TypeError("'text/html' is not a valid JavaScript MIME type."))
        ).toBe(true);
        expect(
            isChunkLoadError(
                new TypeError("Failed to fetch dynamically imported module: /assets/RoomPage.js")
            )
        ).toBe(true);
        expect(isChunkLoadError(new Error("Importing a module script failed."))).toBe(true);
        expect(isChunkLoadError(new Error("Network timeout"))).toBe(false);
    });

    it("guards reloadOnceForChunkRecovery with a cooldown window", () => {
        const reloadMock = vi.fn();
        Object.defineProperty(window, "location", {
            configurable: true,
            value: { ...window.location, reload: reloadMock },
        });

        expect(reloadOnceForChunkRecovery()).toBe(true);
        expect(reloadMock).toHaveBeenCalledTimes(1);

        // Immediate second call within cooldown must not trigger another reload
        expect(reloadOnceForChunkRecovery()).toBe(false);
        expect(reloadMock).toHaveBeenCalledTimes(1);
    });

    it("rethrows non-chunk errors cleanly in importWithRetry", async () => {
        await expect(
            importWithRetry(() => Promise.reject(new Error("Application logic failure")))
        ).rejects.toThrow("Application logic failure");
    });
});
