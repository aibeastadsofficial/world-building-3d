"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minimize2, Pause, Play, Subtitles, Volume2, VolumeX } from "lucide-react";
import type { ShowreelVideoRecord } from "@/types/domain";
import { JourneySceneCanvas } from "@/components/three/JourneySceneCanvas";

interface ShowreelPlayerProps {
  showreel: ShowreelVideoRecord;
  autoPlayMuted?: boolean;
  className?: string;
}

export function ShowreelPlayer({
  showreel,
  autoPlayMuted = false,
  className = "",
}: ShowreelPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const hasVideoFile = Boolean(showreel.videoUrl && showreel.videoUrl.trim());
  const duration = showreel.durationSeconds || 90;

  const [playing, setPlaying] = useState(autoPlayMuted);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Synchronized timer for WebGL demonstration mode
  useEffect(() => {
    if (hasVideoFile || !playing) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.25 >= duration) {
          setPlaying(false);
          return duration;
        }
        return prev + 0.25;
      });
    }, 250);
    return () => clearInterval(interval);
  }, [hasVideoFile, playing, duration]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const currentChapterIndex = useMemo(() => {
    const idx = showreel.chapters.findIndex(
      (c) => currentTime >= c.startSec && currentTime < c.endSec
    );
    return idx >= 0 ? idx : showreel.chapters.length - 1;
  }, [showreel.chapters, currentTime]);

  const currentChapter = showreel.chapters[currentChapterIndex] || showreel.chapters[0];

  const togglePlay = () => {
    if (hasVideoFile && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
      return;
    }
    if (currentTime >= duration) setCurrentTime(0);
    setPlaying((p) => !p);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
  };

  const seekTo = (sec: number) => {
    setCurrentTime(sec);
    if (videoRef.current) {
      videoRef.current.currentTime = sec;
    }
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-3xl border border-[var(--wb-border)] bg-[#050507] text-white shadow-2xl ${className}`}
    >
      {/* Top Status Badge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-black/75 to-transparent px-5 py-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/40 bg-black/60 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#00D9FF] backdrop-blur-md">
          {hasVideoFile ? "Studio Showreel" : "Animated WebGL Concept Demonstration"}
        </span>
        <span className="font-mono text-xs text-[#C0C7D1]">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {/* Stage: Real Video OR Synchronized WebGL 6-Chapter Demonstration */}
      <div className="relative aspect-video w-full">
        {hasVideoFile ? (
          <video
            ref={videoRef}
            src={showreel.videoUrl}
            poster={showreel.posterUrl || undefined}
            autoPlay={autoPlayMuted}
            muted={muted}
            playsInline
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => setPlaying(false)}
            className="h-full w-full object-cover"
          >
            {showreel.captionsUrl && (
              <track
                kind="captions"
                src={showreel.captionsUrl}
                srcLang="en"
                label="English"
                default={showCaptions}
              />
            )}
          </video>
        ) : (
          <div className="relative h-full w-full">
            <JourneySceneCanvas
              activeScene={Math.min(5, currentChapterIndex)}
              progress={currentTime / duration}
            />
            {/* Closing Title Card in 70-90s */}
            {currentTime >= 70 && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#050507]/55 px-6 text-center backdrop-blur-sm">
                <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
                  WORLD BUILDERS
                </p>
                <h3 className="font-heading wb-metallic-text mt-3 text-2xl sm:text-4xl md:text-5xl font-bold">
                  Your Vision. Our Technology. Unlimited Possibilities.
                </h3>
              </div>
            )}
          </div>
        )}

        {/* Captions Overlay */}
        {showCaptions && currentChapter && (
          <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex justify-center px-4">
            <div className="max-w-2xl rounded-xl bg-black/75 px-4 py-2 text-center text-xs sm:text-sm text-white backdrop-blur-md border border-white/10">
              <span className="mr-2 font-mono text-[11px] text-[#00D9FF]">
                {currentChapter.title}:
              </span>
              {currentChapter.caption}
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="relative z-20 border-t border-white/10 bg-[#080F20]/95 px-4 py-3 sm:px-6">
        {/* Progress Scrubber */}
        <input
          type="range"
          min={0}
          max={duration}
          step={0.25}
          value={currentTime}
          aria-label="Showreel timeline scrubber"
          onChange={(e) => seekTo(Number(e.target.value))}
          className="mb-3 h-1.5 w-full cursor-pointer accent-[#00D9FF]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause showreel" : "Play showreel"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2563FF] text-white hover:bg-[#1D4ED8] transition"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#C0C7D1] hover:border-[#00D9FF] hover:text-white transition"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowCaptions((c) => !c)}
              aria-label="Toggle captions"
              className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs transition ${
                showCaptions
                  ? "border-[#00D9FF]/60 bg-[#00D9FF]/15 text-[#00D9FF]"
                  : "border-white/15 text-[#C0C7D1]"
              }`}
            >
              <Subtitles className="h-3.5 w-3.5" />
              CC
            </button>
          </div>

          {/* Chapter Jump Pills */}
          <div className="hidden xl:flex items-center gap-1.5">
            {showreel.chapters.map((ch, idx) => (
              <button
                key={ch.title}
                type="button"
                onClick={() => seekTo(ch.startSec)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition ${
                  currentChapterIndex === idx
                    ? "bg-[#2563FF] text-white"
                    : "bg-white/5 text-[#9299A8] hover:text-white"
                }`}
              >
                {ch.startSec}s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs text-[#C0C7D1] hover:border-[#00D9FF] hover:text-white transition"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit" : "Fullscreen"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
