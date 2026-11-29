import {
    CHAT_BUBBLE_GROUP_WINDOW_MS,
    CHAT_BUBBLE_MAX_VISIBLE,
} from "./constants.js";

/**
 * Inserts or groups an incoming chat message into the floating bubble list,
 * merging consecutive messages from the same sender within the grouping window
 * and capping the visible stack to `CHAT_BUBBLE_MAX_VISIBLE`.
 */
export const upsertChatBubble = (list = [], msg, now = Date.now()) => {
    if (!msg?.id || !msg?.text) return list;

    const latest = list[list.length - 1];
    if (
        latest &&
        latest.uid === msg.uid &&
        now - (latest.updatedAt || 0) <= CHAT_BUBBLE_GROUP_WINDOW_MS
    ) {
        const mergedText = `${latest.text}\n${msg.text}`.trim();
        const updated = {
            ...latest,
            id: msg.id,
            text: mergedText,
            count: (latest.count || 1) + 1,
            updatedAt: now,
        };
        return [...list.slice(0, -1), updated];
    }

    const nextItem = {
        id: msg.id,
        uid: msg.uid,
        name: msg.name || "Member",
        text: msg.text,
        count: 1,
        updatedAt: now,
    };

    const next = [...list, nextItem];
    return next.length > CHAT_BUBBLE_MAX_VISIBLE
        ? next.slice(next.length - CHAT_BUBBLE_MAX_VISIBLE)
        : next;
};
