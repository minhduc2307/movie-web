import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Play,
    Pause,
    RotateCcw,
    RotateCw,
    Volume2,
    Volume1,
    VolumeX,
    Maximize,
    Minimize,
    PictureInPicture2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import PlayerIconButton from "./PlayerIconButton";
import PlayerSeekBar from "./PlayerSeekBar";
import PlayerSettingsMenu from "./PlayerSettingsMenu";
import {
    SEEK_STEP_SECONDS,
    formatMediaTime,
    getBufferedPercent,
} from "./playerUtils";

const INITIAL_PROGRESS = { currentTime: 0, duration: 0, bufferedPercent: 0 };

const PlayerControlBar = ({
    videoRef,
    srcMovie,
    showControls,
    isPlaying,
    pendingSeekTime,
    volume,
    isMuted,
    playbackRate,
    isFullscreen,
    portalContainer,
    canUsePip,
    levels,
    currentLevel,
    allowSpeedControl,
    extraControls,
    settingsOpen,
    onSettingsOpenChange,
    onTogglePlay,
    onSkipBy,
    onSeekCommit,
    onToggleMute,
    onVolumeChange,
    onSelectLevel,
    onSelectPlaybackRate,
    onTogglePip,
    onToggleFullscreen,
    onDragStateChange,
    onControlsPointerEnter,
    onControlsPointerLeave,
    onControlsFocus,
    onControlsBlur,
    onControlsTouchInteract,
}) => {
    const { t } = useTranslation();
    const isDraggingRef = useRef(false);
    const pendingSeekRef = useRef(pendingSeekTime);
    pendingSeekRef.current = pendingSeekTime;

    const [progress, setProgress] = useState(INITIAL_PROGRESS);
    const [previewTime, setPreviewTime] = useState(null);

    useEffect(() => {
        setProgress(INITIAL_PROGRESS);
        setPreviewTime(null);
    }, [srcMovie]);

    // Isolate high-frequency timeupdate/progress re-renders inside the control bar
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const syncFromVideo = () => {
            const dur = Number.isFinite(video.duration) ? video.duration : 0;
            const lockSeekPosition =
                isDraggingRef.current || pendingSeekRef.current !== null || video.seeking;
            setProgress((prev) => ({
                currentTime: lockSeekPosition ? prev.currentTime : video.currentTime || 0,
                duration: dur,
                bufferedPercent: getBufferedPercent(video, dur),
            }));
        };

        const handleSeeked = () => {
            const dur = Number.isFinite(video.duration) ? video.duration : 0;
            setProgress({
                currentTime: video.currentTime || 0,
                duration: dur,
                bufferedPercent: getBufferedPercent(video, dur),
            });
        };

        const handleEmptied = () => setProgress(INITIAL_PROGRESS);

        syncFromVideo();
        const events = ["timeupdate", "progress", "loadedmetadata", "durationchange"];
        events.forEach((evt) => video.addEventListener(evt, syncFromVideo));
        video.addEventListener("seeked", handleSeeked);
        video.addEventListener("emptied", handleEmptied);

        return () => {
            events.forEach((evt) => video.removeEventListener(evt, syncFromVideo));
            video.removeEventListener("seeked", handleSeeked);
            video.removeEventListener("emptied", handleEmptied);
        };
    }, [videoRef, srcMovie]);

    const VolumeIcon =
        isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

    const displayedTime = previewTime ?? pendingSeekTime ?? progress.currentTime;

    return (
        <div
            className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-2 pt-4 pb-1.5 transition-opacity duration-300 sm:px-4 sm:pt-10 sm:pb-3",
                showControls ? "opacity-100" : "opacity-0"
            )}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                onPointerDownCapture={(e) => {
                    e.stopPropagation();
                    onControlsTouchInteract?.(e);
                }}
                onPointerEnter={onControlsPointerEnter}
                onPointerLeave={onControlsPointerLeave}
                onFocusCapture={onControlsFocus}
                onBlurCapture={onControlsBlur}
                className={cn(showControls ? "pointer-events-auto" : "pointer-events-none")}
            >
                <PlayerSeekBar
                    currentTime={displayedTime}
                    duration={progress.duration}
                    bufferedPercent={progress.bufferedPercent}
                    onDragChange={(dragging) => {
                        isDraggingRef.current = dragging;
                        if (!dragging) setPreviewTime(null);
                        onDragStateChange(dragging);
                    }}
                    onSeekPreview={setPreviewTime}
                    onSeekCommit={(targetSeconds) => {
                        setPreviewTime(null);
                        onSeekCommit(targetSeconds);
                    }}
                />

                <div className="mt-1 flex items-center justify-between gap-1 sm:gap-2">
                    <div className="flex min-w-0 items-center gap-0 sm:gap-1.5">
                        <PlayerIconButton
                            label={isPlaying ? t("watch.player.pause") : t("watch.player.play")}
                            portalContainer={portalContainer}
                            onClick={onTogglePlay}
                            className="text-white hover:text-primary"
                        >
                            {isPlaying ? (
                                <Pause className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                            ) : (
                                <Play className="ml-0.5 h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                            )}
                        </PlayerIconButton>

                        <PlayerIconButton
                            label={t("watch.player.rewind")}
                            portalContainer={portalContainer}
                            onClick={() => onSkipBy(-SEEK_STEP_SECONDS)}
                            className="hidden min-[480px]:inline-flex"
                        >
                            <RotateCcw className="h-[18px] w-[18px]" />
                        </PlayerIconButton>

                        <PlayerIconButton
                            label={t("watch.player.forward")}
                            portalContainer={portalContainer}
                            onClick={() => onSkipBy(SEEK_STEP_SECONDS)}
                            className="hidden min-[480px]:inline-flex"
                        >
                            <RotateCw className="h-[18px] w-[18px]" />
                        </PlayerIconButton>

                    <div className="group/vol flex items-center">
                        <PlayerIconButton
                            label={
                                isMuted || volume === 0
                                    ? t("watch.player.unmute")
                                    : t("watch.player.mute")
                            }
                            portalContainer={portalContainer}
                            onClick={onToggleMute}
                        >
                            <VolumeIcon className="h-[18px] w-[18px]" />
                        </PlayerIconButton>
                        <div className="hidden w-0 overflow-hidden transition-all duration-200 sm:flex sm:items-center group-hover/vol:w-20 group-focus-within/vol:w-20">
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.05}
                                value={isMuted ? 0 : volume}
                                onChange={(e) => onVolumeChange(Number(e.target.value))}
                                aria-label={t("watch.player.volume")}
                                className="ml-1 h-1 w-16 cursor-pointer accent-primary"
                            />
                        </div>
                    </div>

                    <div className="ml-1 flex items-center gap-0.5 text-[11px] font-medium tabular-nums text-slate-200 sm:ml-1.5 sm:gap-1 sm:text-[13px]">
                        <span className="text-white">{formatMediaTime(displayedTime)}</span>
                        <span className="text-slate-400">/</span>
                        <span className="text-slate-300">{formatMediaTime(progress.duration)}</span>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-0 sm:gap-1">
                    {typeof extraControls === "function"
                        ? extraControls({ isFullscreen, portalContainer })
                        : extraControls}

                    <PlayerSettingsMenu
                        levels={levels}
                        currentLevel={currentLevel}
                        onSelectLevel={onSelectLevel}
                        playbackRate={playbackRate}
                        onSelectPlaybackRate={onSelectPlaybackRate}
                        allowSpeedControl={allowSpeedControl}
                        isOpen={settingsOpen}
                        onOpenChange={onSettingsOpenChange}
                        portalContainer={portalContainer}
                    />

                    {canUsePip && (
                        <PlayerIconButton
                            label={t("watch.player.pip")}
                            portalContainer={portalContainer}
                            onClick={onTogglePip}
                            className="hidden sm:flex"
                        >
                            <PictureInPicture2 className="h-[18px] w-[18px]" />
                        </PlayerIconButton>
                    )}

                    <PlayerIconButton
                        label={
                            isFullscreen
                                ? t("watch.player.exitFullscreen")
                                : t("watch.player.fullscreen")
                        }
                        portalContainer={portalContainer}
                        onClick={onToggleFullscreen}
                    >
                        {isFullscreen ? (
                            <Minimize className="h-[18px] w-[18px]" />
                        ) : (
                            <Maximize className="h-[18px] w-[18px]" />
                        )}
                    </PlayerIconButton>
                </div>
            </div>
            </div>
        </div>
    );
};

export default PlayerControlBar;
