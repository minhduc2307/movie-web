import { lazy } from "react";

const RELOAD_STORAGE_KEY = "motphim_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15000;

const CHUNK_ERROR_PATTERNS = [
    /failed to fetch dynamically imported module/i,
    /importing a module script failed/i,
    /not a valid javascript mime type/i,
    /chunkloaderror/i,
    /loading chunk/i,
];

/**
 * Checks whether an error was caused by a missing or stale JS module chunk
 * (for example, Safari/WebKit receiving index.html after a new deployment).
 */
export const isChunkLoadError = (error) => {
    const message = String(error?.message || error || "");
    return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
};

/**
 * Triggers a single hard reload within a cooldown window to fetch the latest
 * asset manifest, preventing infinite reload loops if the user is offline.
 *
 * @returns {boolean} True when a reload was initiated
 */
export const reloadOnceForChunkRecovery = () => {
    if (typeof window === "undefined") return false;

    const now = Date.now();
    try {
        const lastReload = Number(window.sessionStorage.getItem(RELOAD_STORAGE_KEY) || 0);
        if (lastReload > 0 && now - lastReload < RELOAD_COOLDOWN_MS) {
            return false;
        }
        window.sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
    } catch {
        // Proceed with reload attempt if sessionStorage is unavailable
    }

    window.location.reload();
    return true;
};

/**
 * Wraps dynamic ES module imports so stale chunk MIME/404 errors automatically
 * trigger one page refresh instead of crashing route navigation.
 */
export const importWithRetry = (importer) =>
    importer().catch((error) => {
        if (isChunkLoadError(error) && reloadOnceForChunkRecovery()) {
            return new Promise(() => {});
        }
        throw error;
    });

/**
 * Drop-in replacement for React.lazy with automatic stale-chunk reload recovery.
 */
export const lazyWithRetry = (importer) => lazy(() => importWithRetry(importer));
