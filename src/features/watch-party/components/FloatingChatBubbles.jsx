import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Crown, X } from "lucide-react";
import { cn } from "@/lib/utils";

const FloatingChatBubbles = memo(
    ({
        bubbles = [],
        reactions = [],
        hostUid,
        onDismissBubble,
        onPauseBubble,
        onResumeBubble,
        onOpenChat,
    }) => {
        const { t } = useTranslation();

        return (
            <>
                {bubbles.length > 0 && (
                    <div
                        aria-live="polite"
                        className="pointer-events-none absolute right-3 top-3 z-20 flex max-w-[min(19rem,calc(100%-1.5rem))] flex-col items-end gap-2 sm:right-4 sm:top-4"
                    >
                        {bubbles.map((bubble) => {
                            const isHost = Boolean(hostUid && bubble.uid === hostUid);
                            const initial = (bubble.name || "U").trim().charAt(0).toUpperCase();

                            return (
                                <div
                                    key={bubble.id}
                                    role="button"
                                    tabIndex={0}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenChat?.(bubble.id);
                                    }}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onOpenChat?.(bubble.id);
                                        }
                                    }}
                                    onMouseEnter={() => onPauseBubble?.(bubble.id)}
                                    onMouseLeave={() => onResumeBubble?.(bubble.id)}
                                    className="group/bubble pointer-events-auto flex w-full cursor-pointer items-start gap-2.5 rounded-2xl border border-white/15 bg-black/70 px-3 py-2 text-left text-white shadow-2xl backdrop-blur-md transition-all duration-200 hover:border-primary/60 hover:bg-black/85 animate-in fade-in slide-in-from-right-4"
                                >
                                    <div
                                        className={cn(
                                            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                                            isHost
                                                ? "bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/50"
                                                : "bg-primary/25 text-rose-200 ring-1 ring-primary/40"
                                        )}
                                    >
                                        {initial}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                            <span className="truncate text-xs font-semibold text-white">
                                                {bubble.name}
                                            </span>
                                            {isHost && (
                                                <Crown
                                                    className="h-3 w-3 shrink-0 text-amber-400"
                                                    aria-label={t("room.hostBadge")}
                                                />
                                            )}
                                        </div>
                                        <p className="mt-0.5 line-clamp-2 whitespace-pre-line break-words text-xs leading-snug text-slate-200">
                                            {bubble.text}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        aria-label={t("room.dismissBubble")}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDismissBubble?.(bubble.id);
                                        }}
                                        className="ml-0.5 rounded-full p-1 text-slate-400 opacity-80 transition-colors hover:bg-white/15 hover:text-white sm:opacity-0 sm:group-hover/bubble:opacity-100 focus-visible:opacity-100"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}

                {reactions.length > 0 && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-16 right-4 z-20 flex flex-col items-end sm:bottom-20 sm:right-6"
                    >
                        {reactions.map((reaction) => (
                            <div
                                key={reaction.id}
                                className="animate-wp-reaction absolute bottom-0 right-0 flex items-center gap-1.5"
                                style={{ right: `${Math.max(0, 24 + (reaction.offsetX || 0))}px` }}
                            >
                                <span className="text-2xl drop-shadow-lg sm:text-3xl">
                                    {reaction.emoji}
                                </span>
                                {reaction.name && (
                                    <span className="rounded-full border border-white/15 bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                                        {reaction.name}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </>
        );
    }
);

FloatingChatBubbles.displayName = "FloatingChatBubbles";

export default FloatingChatBubbles;
