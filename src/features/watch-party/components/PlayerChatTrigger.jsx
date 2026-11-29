import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MessageCircle, SmilePlus } from "lucide-react";
import { ROOM_REACTION_EMOJIS } from "@/features/watch-party/lib/constants";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import PlayerIconButton from "@/components/VideoPlayer/PlayerIconButton";
import { cn } from "@/lib/utils";

const PlayerChatTrigger = ({
    unreadCount = 0,
    isChatActive = false,
    isMember = false,
    portalContainer,
    onToggleChat,
    onSendReaction,
}) => {
    const { t } = useTranslation();
    const [emojiOpen, setEmojiOpen] = useState(false);

    return (
        <div className="flex items-center gap-0.5">
            {onSendReaction && (
                <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
                    <PopoverTrigger asChild>
                        <PlayerIconButton
                            label={t("room.sendReaction")}
                            portalContainer={portalContainer}
                            disabled={!isMember}
                        >
                            <SmilePlus className="h-[18px] w-[18px]" />
                        </PlayerIconButton>
                    </PopoverTrigger>
                    <PopoverContent
                        side="top"
                        align="end"
                        container={portalContainer}
                        className="w-auto rounded-full border-white/15 bg-[#0d1220]/95 p-1.5 shadow-2xl backdrop-blur-xl"
                    >
                        <div className="flex items-center gap-1">
                            {ROOM_REACTION_EMOJIS.map((emoji) => (
                                <Button
                                    key={emoji}
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={!isMember}
                                    onClick={() => {
                                        onSendReaction(emoji);
                                        setEmojiOpen(false);
                                    }}
                                    className="h-9 w-9 rounded-full text-lg hover:scale-125 hover:bg-white/10 transition-transform"
                                >
                                    {emoji}
                                </Button>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>
            )}

            <div className="relative">
                <PlayerIconButton
                    label={t("room.tabs.chat")}
                    portalContainer={portalContainer}
                    onClick={onToggleChat}
                    className={cn(isChatActive && "text-primary hover:text-primary")}
                >
                    <MessageCircle className="h-[18px] w-[18px]" />
                </PlayerIconButton>
                {unreadCount > 0 && (
                    <span className="pointer-events-none absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white shadow">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </div>
        </div>
    );
};

export default PlayerChatTrigger;
