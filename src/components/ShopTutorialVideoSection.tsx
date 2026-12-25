import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { prefersReducedMotion } from '../utils/interactions';

const TUTORIAL_VIDEO_SRC = '/assets/aistudio/Tutorial_Meowmories_16x9_domain_baru_499ed725.mp4';

const formatDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '01:07';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const ShopTutorialVideoSection: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion());
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [durationLabel, setDurationLabel] = useState<string>('01:07');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (prefersReducedMotion()) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(() => setIsPlaying(false));
    }
  }, []);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDurationLabel(formatDuration(video.duration));
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const dur = video.duration || 67;
    setProgressPct(Math.min(100, (video.currentTime / dur) * 100));
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (!video.muted && video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const replayFromStart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    setIsMuted(false);
    video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  };

  return (
    <section
      id="cara-mengedit-template"
      aria-label="Video panduan membeli dan cara mengedit template MEOWMORIES"
      className="py-14 sm:py-20 bg-linen/65 border-y border-atelier"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-9">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-atelier reveal-el from-bottom">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
              PANDUAN PEMBELIAN &amp; EDITING
            </p>
            <h2 className="font-serif text-[clamp(32px,4.2vw,48px)] font-normal leading-[1.08] tracking-[-0.02em] text-espresso">
              Panduan Membeli &amp; <em className="italic text-clay">Cara Mengedit</em>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-taupe max-w-md leading-relaxed">
            Simak panduan lengkap mulai dari memilih template di halaman Shop, checkout dan pembayaran QRIS melalui Lynk.id, membuka tautan di email, hingga membuat salinan dan memasukkan fotomu di Canva.
          </p>
        </div>

        {/* Full-Width 100% Video Player */}
        <div className="w-full reveal-el from-bottom">
          <div className="w-full rounded-2xl overflow-hidden border border-atelier bg-espresso shadow-[0_26px_64px_rgba(30,27,24,0.18)]">
            {/* Top Minimal Video Header Bar */}
            <div className="px-5 py-3 bg-espresso border-b border-white/10 flex items-center justify-between gap-3 text-xs text-white">
              <span className="font-medium truncate">
                Video Panduan MEOWMORIES
              </span>
              <span className="text-[11px] text-white/65 tabular-nums shrink-0">
                Tutorial {durationLabel}
              </span>
            </div>

            {/* 16:9 HD Video Container */}
            <div className="relative aspect-video w-full bg-espresso">
              <video
                ref={videoRef}
                src={TUTORIAL_VIDEO_SRC}
                autoPlay={!prefersReducedMotion()}
                muted={isMuted}
                loop
                playsInline
                controls
                preload="metadata"
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdate}
                onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="w-full h-full object-cover block"
              />
            </div>

            {/* Slim Live Progress Track */}
            <div className="h-1 w-full bg-white/10">
              <div
                style={{ width: `${progressPct.toFixed(1)}%` }}
                className="h-full bg-clay transition-[width] duration-150 ease-linear"
              />
            </div>

            {/* Bottom Studio Control Bar */}
            <div className="px-4 sm:px-5 py-3.5 bg-espresso flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-clay hover:bg-white hover:text-espresso active:bg-moss active:text-white text-white text-xs font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Putar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Nyalakan suara narasi video' : 'Bisukan suara video'}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                    isMuted
                      ? 'border-white/25 bg-white/10 hover:bg-white hover:text-espresso text-white'
                      : 'border-clay bg-clay/20 hover:bg-clay text-sand hover:text-white'
                  }`}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Nyalakan Suara</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Suara Aktif</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={replayFromStart}
                aria-label="Putar ulang video dari awal"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/20 hover:bg-white hover:text-espresso active:bg-clay active:text-white text-white/90 text-xs font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.9} />
                <span>Ulangi</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
