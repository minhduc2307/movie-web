import { useTranslation } from "react-i18next";
import { Play, Users } from "lucide-react";
import { MAX_ROOM_MEMBERS } from "@/features/watch-party/lib/constants";
import { Button } from "@/components/ui/button";

const JoinOverlay = ({ movieTitle, memberCount, onJoin }) => {
    const { t } = useTranslation();

    return (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 overflow-y-auto bg-black/80 p-3 text-center backdrop-blur-md sm:gap-4 sm:p-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 sm:px-3 sm:py-1 sm:text-xs">
                <Users className="h-3 w-3 text-primary sm:h-3.5 sm:w-3.5" />
                <span>
                    {t("room.watchingCount", {
                        count: memberCount,
                        max: MAX_ROOM_MEMBERS,
                    })}
                </span>
            </div>

            {movieTitle && (
                <h2 className="max-w-lg text-sm font-bold text-white line-clamp-1 sm:text-xl sm:line-clamp-2">
                    {movieTitle}
                </h2>
            )}

            <p className="hidden max-w-md text-xs text-slate-300 sm:block sm:text-sm">
                {t("room.joinHint")}
            </p>

            <Button
                type="button"
                size="lg"
                onClick={onJoin}
                className="h-9 gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-white shadow-xl shadow-primary/30 transition-transform hover:scale-105 hover:bg-primary/90 sm:h-12 sm:gap-2 sm:px-7 sm:text-base"
            >
                <Play className="h-4 w-4 fill-current sm:h-5 sm:w-5" />
                <span>{t("room.joinAndSync")}</span>
            </Button>
        </div>
    );
};

export default JoinOverlay;
