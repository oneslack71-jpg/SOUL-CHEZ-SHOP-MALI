import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { HERO_POSTER_URL, HERO_VIDEO_URL } from '../data/seedCatalog';
import {
  computeScrollProgress,
  mapProgressToVideoTime,
  shouldUpdateVideoTime,
  stepSmoothTime,
} from '../utils/videoScrub';

/**
 * Scroll-controlled cinematic MP4 hero.
 * Video NEVER autoplays (never calls video.play()).
 * Keeps video paused and scrubs video.currentTime smoothly forward/backward
 * directly from scroll position with exact exponential smoothing.
 */
export function CinematicHero() {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Scroll-driven video timeline loop (no React setState inside rAF!)
  useEffect(() => {
    if (reducedMotion || videoFailed) return;

    const wrapper = wrapperRef.current;
    const video = videoRef.current;
    if (!wrapper || !video) return;

    // Guarantee video stays paused at all times
    video.pause();

    let targetTime = 0;
    let currentTime = 0;
    let lastTimestamp = performance.now();
    let rafId = 0;
    let active = true;

    const updateTargetFromScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const progress = computeScrollProgress(rect.top, rect.height, window.innerHeight);

      // Reflect progress cleanly via transform & DOM attribute (no re-renders)
      wrapper.setAttribute('data-scroll-progress', progress.toFixed(3));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      if (Number.isFinite(video.duration) && video.duration > 0) {
        targetTime = mapProgressToVideoTime(progress, video.duration);
      }
    };

    const tick = (now: number) => {
      if (!active) return;
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      // Requested exponential smoothing formula:
      // current += (target - current) * (1 - Math.exp(-dt * 8));
      currentTime = stepSmoothTime(currentTime, targetTime, dt, 8);

      if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
        const clamped = Math.max(0, Math.min(video.duration, currentTime));
        if (shouldUpdateVideoTime(video.currentTime, clamped, 0.008)) {
          try {
            video.currentTime = clamped;
          } catch {
            // Browser may ignore seeks while decoding initial frame
          }
        }
        wrapper.setAttribute('data-video-time', clamped.toFixed(2));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleLoadedMetadata = () => {
      video.pause();
      if (window.scrollY === 0 && video.readyState >= 1) {
        try {
          video.currentTime = 0.001;
        } catch {
          // Ignore seek errors before initial buffer
        }
      }
      setVideoReady(true);
      updateTargetFromScroll();
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('resize', updateTargetFromScroll, { passive: true });

    updateTargetFromScroll();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('resize', updateTargetFromScroll);
    };
  }, [reducedMotion, videoFailed]);

  return (
    <section
      ref={wrapperRef}
      data-scroll-progress="0.000"
      data-video-time="0.00"
      className={`relative w-full bg-[#0A0A0B] ${reducedMotion ? 'h-screen' : 'h-[260vh]'}`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* Background poster (always crisp behind video and used as reduced-motion / error fallback) */}
        <img
          src={HERO_POSTER_URL}
          alt="SOUL CHEZ SHOP univers luxe mode et technologie"
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />

        {/* Scroll-controlled paused MP4 background video */}
        {!reducedMotion && !videoFailed && (
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            poster={HERO_POSTER_URL}
            onLoadedData={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src={HERO_VIDEO_URL} type="video/mp4" />
          </video>
        )}

        {/* Measured cinematic contrast scrim ensuring WCAG AA readability across every frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/92 via-[#0A0A0B]/52 to-[#0A0A0B]/48"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B]/80 via-[#0A0A0B]/30 to-transparent"
        />

        {/* Foreground editorial content */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 md:px-10 pt-16">
          <div className="max-w-2xl space-y-6">
            <h1 className="font-display text-[clamp(2.65rem,5.4vw,4.75rem)] font-semibold leading-[1.03] tracking-[-0.01em] text-[#F7F6F2]">
              L&apos;innovation et le style à portée de main.
            </h1>
            <p className="text-base md:text-lg text-white/82 leading-relaxed max-w-xl">
              Découvrez une nouvelle expérience d&apos;achat réunissant mode, technologie et
              solutions énergétiques.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                to="/boutique"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C9A24D] text-[#0A0A0B] text-sm font-semibold hover:bg-[#E2C882] transition-colors whitespace-nowrap shrink-0 focus-gold"
              >
                <span>Découvrir nos produits</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href="#mode"
                className="inline-flex items-center gap-1.5 py-2 text-white/90 text-sm font-medium border-b border-white/40 hover:border-[#E2C882] hover:text-[#E2C882] transition-colors whitespace-nowrap shrink-0 focus-gold"
              >
                <span>Explorer</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Subtle gold scroll indicator hairline */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-[2px] bg-white/15"
          >
            <div
              ref={progressBarRef}
              className="h-full bg-[#C9A24D] origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
