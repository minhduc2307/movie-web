import { useTranslation } from "react-i18next";
import { Bell, BellOff, MessageSquare, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppTooltip } from "@/components/common";
import ChatPanel from "./ChatPanel";

const FullscreenChatDrawer = ({
    open,
    onClose,
    messages,
    currentUid,
    isMember,
    isSending,
    onSendMessage,
    onSendReaction,
    bubblesEnabled,
    onToggleBubbles,
    soundEnabled,
    onToggleSound,
}) => {
    const { t } = useTranslation();

    if (!open) return null;

    return (
        <aside
            aria-label={t("room.tabs.chat")}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="absolute bottom-16 right-3 top-3 z-30 flex w-80 max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b101b]/90 text-white shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-right-4 sm:right-4"
        >
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-3">
                <div className="flex items-center gap-2 text-sm font-bold">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    <span>{t("room.tabs.chat")}</span>
                </div>

                <div className="flex items-center gap-1">
                    <AppTooltip
                        label={bubblesEnabled ? t("room.bubblesOn") : t("room.bubblesOff")}
                    >
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={onToggleBubbles}
                            aria-label={bubblesEnabled ? t("room.bubblesOn") : t("room.bubblesOff")}
                            className="h-8 w-8 rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                        >
                            {bubblesEnabled ? (
                                <Bell className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                                <BellOff className="h-3.5 w-3.5 text-slate-400" />
                            )}
                        </Button>
                    </AppTooltip>

                    <AppTooltip label={soundEnabled ? t("room.soundOn") : t("room.soundOff")}>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={onToggleSound}
                            aria-label={soundEnabled ? t("room.soundOn") : t("room.soundOff")}
                            className="h-8 w-8 rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                        >
                            {soundEnabled ? (
                                <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                            ) : (
                                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                            )}
                        </Button>
                    </AppTooltip>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        aria-label={t("nav.closeMenu")}
                        className="h-8 w-8 rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
                <ChatPanel
                    messages={messages}
                    currentUid={currentUid}
                    isMember={isMember}
                    isSending={isSending}
                    onSendMessage={onSendMessage}
                    onSendReaction={onSendReaction}
                />
            </div>
        </aside>
    );
};

export default FullscreenChatDrawer;
