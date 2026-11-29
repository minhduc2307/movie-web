import { useCallback, useEffect, useRef, useState } from "react";
import {
    CHAT_MAX_LENGTH,
    CHAT_MESSAGE_LIMIT,
    CHAT_THROTTLE_MS,
    REACTION_FLOAT_DURATION_MS,
    REACTION_THROTTLE_MS,
} from "@/features/watch-party/lib/constants";
import { getSafeDisplayName } from "@lib/userUtils";
import {
    sendRoomMessage,
    sendRoomReaction,
    subscribeRoomMessages,
    subscribeRoomReactions,
} from "@/services/firebase/chatService";

export const useRoomChat = ({
    roomId,
    user,
    isMember,
    isActiveTab,
    enabled = true,
    onIncomingMessage,
}) => {
    const [messages, setMessages] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isSending, setIsSending] = useState(false);
    const [floatingReactions, setFloatingReactions] = useState([]);

    const seenIdsRef = useRef(new Set());
    const seenReactionIdsRef = useRef(new Set());
    const lastSentAtRef = useRef(0);
    const lastReactionAtRef = useRef(0);
    const reactionTimersRef = useRef(new Set());
    const initialLoadDoneRef = useRef(false);
    const isActiveTabRef = useRef(isActiveTab);
    const onIncomingMessageRef = useRef(onIncomingMessage);
    isActiveTabRef.current = isActiveTab;
    onIncomingMessageRef.current = onIncomingMessage;

    useEffect(() => {
        if (isActiveTab) {
            setUnreadCount(0);
        }
    }, [isActiveTab]);

    const pushFloatingReaction = useCallback((reaction) => {
        if (!reaction?.emoji) return;
        const id = reaction.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const offsetX = Math.round((Math.random() - 0.5) * 44);
        setFloatingReactions((prev) => [...prev.slice(-14), { ...reaction, id, offsetX }]);

        const timer = setTimeout(() => {
            reactionTimersRef.current.delete(timer);
            setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
        }, REACTION_FLOAT_DURATION_MS);
        reactionTimersRef.current.add(timer);
    }, []);

    useEffect(() => {
        const timers = reactionTimersRef.current;
        if (!enabled || !roomId || !user?.uid) {
            setMessages([]);
            setUnreadCount(0);
            setFloatingReactions([]);
            seenIdsRef.current.clear();
            seenReactionIdsRef.current.clear();
            initialLoadDoneRef.current = false;
            return;
        }

        let cancelled = false;
        let unsubscribeMessages = null;
        let unsubscribeReactions = null;

        seenIdsRef.current.clear();
        seenReactionIdsRef.current.clear();
        initialLoadDoneRef.current = false;
        setMessages([]);
        setUnreadCount(0);
        setFloatingReactions([]);

        subscribeRoomMessages(roomId, {
            onMessage: (msg) => {
                if (cancelled || seenIdsRef.current.has(msg.id)) return;
                seenIdsRef.current.add(msg.id);

                setMessages((prev) => {
                    const next = [...prev, msg];
                    return next.length > CHAT_MESSAGE_LIMIT
                        ? next.slice(next.length - CHAT_MESSAGE_LIMIT)
                        : next;
                });

                if (
                    initialLoadDoneRef.current &&
                    !isActiveTabRef.current &&
                    msg.uid !== user.uid
                ) {
                    setUnreadCount((count) => count + 1);
                    onIncomingMessageRef.current?.(msg);
                }
            },
            onInitialLoaded: () => {
                if (!cancelled) {
                    initialLoadDoneRef.current = true;
                }
            },
            onError: (err) => {
                if (import.meta.env.DEV) {
                    console.error("[useRoomChat] Subscription error:", err);
                }
            },
        })
            .then((unsub) => {
                if (cancelled) unsub?.();
                else unsubscribeMessages = unsub;
            })
            .catch((err) => {
                if (import.meta.env.DEV) {
                    console.error("[useRoomChat] Init error:", err);
                }
            });

        subscribeRoomReactions(roomId, {
            onReaction: (reaction) => {
                if (cancelled || seenReactionIdsRef.current.has(reaction.id)) return;
                seenReactionIdsRef.current.add(reaction.id);
                if (reaction.uid !== user.uid) {
                    pushFloatingReaction(reaction);
                }
            },
        })
            .then((unsub) => {
                if (cancelled) unsub?.();
                else unsubscribeReactions = unsub;
            })
            .catch(() => {});

        return () => {
            cancelled = true;
            unsubscribeMessages?.();
            unsubscribeReactions?.();
            timers.forEach((timer) => clearTimeout(timer));
            timers.clear();
        };
    }, [enabled, roomId, user?.uid, pushFloatingReaction]);

    const sendMessage = useCallback(
        async (rawText) => {
            const cleanText = String(rawText || "").trim();
            if (!cleanText || !isMember || !user?.uid || !roomId) {
                return { ok: false, reason: "invalid" };
            }
            if (cleanText.length > CHAT_MAX_LENGTH) {
                return { ok: false, reason: "too_long" };
            }

            const now = Date.now();
            if (now - lastSentAtRef.current < CHAT_THROTTLE_MS) {
                return { ok: false, reason: "throttled" };
            }

            lastSentAtRef.current = now;
            setIsSending(true);
            try {
                await sendRoomMessage({ roomId, user, text: cleanText });
                return { ok: true };
            } catch (err) {
                if (import.meta.env.DEV) {
                    console.error("[useRoomChat] Send error:", err);
                }
                return { ok: false, reason: "error" };
            } finally {
                setIsSending(false);
            }
        },
        [roomId, user, isMember]
    );

    const sendReaction = useCallback(
        async (emoji) => {
            if (!isMember || !user?.uid || !roomId || !emoji) return false;
            const now = Date.now();
            if (now - lastReactionAtRef.current < REACTION_THROTTLE_MS) {
                return false;
            }
            lastReactionAtRef.current = now;

            pushFloatingReaction({
                uid: user.uid,
                name: getSafeDisplayName(user),
                emoji,
            });

            try {
                await sendRoomReaction({ roomId, user, emoji });
                return true;
            } catch {
                // Local feedback already displayed cleanly even if DB rule update is pending
                return false;
            }
        },
        [isMember, user, roomId, pushFloatingReaction]
    );

    return {
        messages,
        unreadCount,
        isSending,
        floatingReactions,
        sendMessage,
        sendReaction,
    };
};
