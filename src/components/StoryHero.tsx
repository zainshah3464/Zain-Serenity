"use client";


import { useRef, useState, useEffect, useCallback, memo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

import SearchBar from "./SearchBar";
import { useHeroLoading } from "./HeroLoadingContext"; // 👈 import
import { trackVideoEngagement } from "@/lib/ga4"; // ← GA4 tracking import

const inter = { className: "still-sans" };
const caveat = { className: "still-display-italic" };

/* ────────────────────────────────────
   Scenes data – match with new 80s video
   ──────────────────────────────────── */
interface Scene {
  id: number;
  heading: string;
  subtext: string;
  quote?: string;
  startTime: number;
  endTime: number;
  handwriting?: "heading" | "subtext" | "quote" | null;
}

const scenes: Scene[] = [
  {
    id: 1,
    heading: "Aerial Awakening",
    subtext:
      "Drone cameras rise over Crystal Cove — turquoise shallows, volcanic cliffs and a sky that never ends.",
    quote: "“Some places don’t need words. They take your breath first.”",
    startTime: 0,
    endTime: 7,
    handwriting: "quote",
  },
  {
    id: 2,
    heading: "Rush of the Waves",
    subtext:
      "Water bikes carve white arcs across the lagoon — pure adrenaline with a backdrop of paradise.",
    startTime: 7,
    endTime: 13,
  },
  {
    id: 3,
    heading: "Sky Symphony",
    subtext:
      "A choreographed drone show lights up the ocean sky, where technology dances with the sea breeze.",
    quote: "“When the stars come down to play.”",
    startTime: 13,
    endTime: 19,
    handwriting: "quote",
  },
  {
    id: 4,
    heading: "Beneath the Surface",
    subtext:
      "The ocean drone dives low — coral gardens, shimmering schools of fish and crystal-clear water.",
    startTime: 19,
    endTime: 25,
  },
  {
    id: 5,
    heading: "Poolside Stillness",
    subtext:
      "Infinity edges melt into the horizon while palm shadows drift slowly across the water.",
    startTime: 25,
    endTime: 31,
    handwriting: "heading",
  },
  {
    id: 6,
    heading: "A Table by the Sea",
    subtext:
      "Candlelight, sea spray and dishes crafted from local harvest — dinner becomes a slow theatre.",
    quote: "“Every meal here is a love affair between land and sea.”",
    startTime: 31,
    endTime: 37,
    handwriting: "quote",
  },
  {
    id: 7,
    heading: "The Art of the Stay",
    subtext:
      "Sunlit suites and chef’s kitchens reveal a private world of understated luxury.",
    startTime: 37,
    endTime: 43,
  },
  {
    id: 8,
    heading: "The Estate",
    subtext:
      "Water villas, winding pathways and pavilions woven through the landscape with intention.",
    startTime: 43,
    endTime: 49,
  },
  {
    id: 9,
    heading: "Endless Horizon",
    subtext:
      "From cliff-top sunsets to sweeping jungle canopies, the panorama never stops.",
    quote: "“Here, every window frames a postcard.”",
    startTime: 49,
    endTime: 56,
    handwriting: "subtext",
  },
  {
    id: 10,
    heading: "Golden Hour",
    subtext:
      "The last light turns the sky to amber as the resort settles into twilight.",
    quote: "“And the sun said goodbye, but the cove whispered — stay.”",
    startTime: 56,
    endTime: 63,
    handwriting: "quote",
  },
  {
    id: 11,
    heading: "Arrival to Remember",
    subtext:
      "A grand entrance through coral cliffs begins your journey into timeless calm.",
    startTime: 63,
    endTime: 70,
  },
  {
    id: 12,
    heading: "Forever Zain’s Serenity",
    subtext:
      "A legacy of nature, design and hospitality — waiting for your story.",
    quote: "“Welcome to the place that doesn’t just host you; it transforms you.”",
    startTime: 70,
    endTime: 80,
    handwriting: "heading",
  },
];

/* ────────────────────────────────────
   Decorative rings & floating dots
   ──────────────────────────────────── */



/* ────────────────────────────────────
   Loading animation
   ──────────────────────────────────── */

const LoadingScreen = memo(function LoadingScreen({
  progress,
}: {
  progress: number;
}) {
  const boundedProgress = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <motion.div
      className={`hero min-w-0 isolate still-video-loader absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      aria-label={`Loading ${boundedProgress}%`}
      role="status"
      aria-live="polite"
    >
      <span className="still-video-loader__sun" aria-hidden="true" />
      <Image
        src="/brand/still-animated-loader-reverse.svg"
        alt="Zain's Serenity"
        width={240}
        height={72}
        unoptimized
        className="still-video-loader__lockup"
      />
      <p className="still-video-loader__caption">A slower way to feel alive.</p>
      <div className="still-video-loader__track" aria-hidden="true">
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: boundedProgress / 100 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          style={{ transformOrigin: "left center" }}
        />
      </div>
      <span className="sr-only">Loading experience: {boundedProgress}%</span>
    </motion.div>
  );
});
/* ────────────────────────────────────
   Error Screen
   ──────────────────────────────────── */
const ErrorScreen = memo(function ErrorScreen() {
  return (
    <motion.div
      className="still-video-error absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="status"
    >
      <Image src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity" width={220} height={66} unoptimized className="still-video-error__lockup" />
      <span className="still-video-error__eyebrow">THE EXPERIENCE IS PAUSED</span>
      <h2 className="still-video-error__title">A moment of calm.</h2>
      <p className="still-video-error__copy">We’re unable to load the film right now. You can continue exploring the property below.</p>
    </motion.div>
  );
});

/* ────────────────────────────────────
   Main StoryHero Component
   ──────────────────────────────────── */
export default function StoryHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVisibleRef = useRef(false);
  const [activeScene, setActiveScene] = useState(0);
  const [videoStatus, setVideoStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [hasEnded, setHasEnded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [heroCopy, setHeroCopy] = useState({ heroTitle: "Aerial Awakening", heroDescription: "Drone cameras rise over Crystal Cove — turquoise shallows, volcanic cliffs and a sky that never ends." });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/property-settings", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data) setHeroCopy((current) => ({ ...current, heroTitle: data.heroTitle || current.heroTitle, heroDescription: data.heroDescription || current.heroDescription })); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const { setIsHeroLoading } = useHeroLoading(); // 👈 context

  // Smoother loading simulation
  useEffect(() => {
    if (videoStatus === "loading") {
      const interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 100) return 100;
          const increment = Math.random() * 2 + 1;
          return Math.min(prev + increment, 100);
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [videoStatus]);

  // 👇 Sync hero loading state to context
  useEffect(() => {
    setIsHeroLoading(videoStatus === "loading");
  }, [videoStatus, setIsHeroLoading]);

  const scrollToNext = useCallback(() => {
    const nextSection = document.getElementById("why-choose-us");
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
    }
  }, []);

  const handleVideoEnded = useCallback(() => {
    setHasEnded(true);
    scrollToNext();
  }, [scrollToNext]);

  // GA4: video engagement tracking (start, pause, complete)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => {
      trackVideoEngagement({ video_title: 'Hero Video', action: 'start' });
    };
    const handlePause = () => {
      trackVideoEngagement({ video_title: 'Hero Video', action: 'pause' });
    };
    const handleEnded = () => {
      trackVideoEngagement({ video_title: 'Hero Video', action: 'complete' });
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const video = videoRef.current;
        if (!video) return;

        isVisibleRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          video.pause();
          return;
        }

        // Respect reduced-motion preferences and keep the large background video unloaded.
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const constrainedNetwork = connection?.saveData === true || ["slow-2g", "2g"].includes(connection?.effectiveType || "");
        if (reducedMotion || constrainedNetwork) {
          setVideoStatus("ready");
          return;
        }

        if (!video.getAttribute("src")) {
          const deferredSource = video.dataset.src;
          if (deferredSource) {
            video.src = deferredSource;
            video.load();
          }
          return;
        }

        if (videoStatus === "ready") {
          if (hasEnded) {
            video.currentTime = 0;
            setHasEnded(false);
          }
          video.play().catch(() => {});
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [videoStatus, hasEnded]);

  const updateActiveScene = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const time = video.currentTime;
    const idx = scenes.findIndex(
      (s) => time >= s.startTime && time < s.endTime
    );
    if (idx !== -1) setActiveScene(idx);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.addEventListener("timeupdate", updateActiveScene);
    return () => video.removeEventListener("timeupdate", updateActiveScene);
  }, [updateActiveScene]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onLoadedData = () => {
      setVideoStatus("ready");
      if (isVisibleRef.current) video.play().catch(() => {});
    };
    const onError = () => setVideoStatus("error");

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("error", onError);

    if (video.readyState >= 2) {
      setVideoStatus("ready");
      if (isVisibleRef.current) video.play().catch(() => {});
    }

    return () => {
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("error", onError);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.addEventListener("ended", handleVideoEnded);
    return () => video.removeEventListener("ended", handleVideoEnded);
  }, [handleVideoEnded]);

  const activeSceneData = activeScene === 0 ? { ...scenes[0], heading: heroCopy.heroTitle, subtext: heroCopy.heroDescription } : scenes[activeScene];

  return (
    <>
      {(
    <>
      <div
        ref={containerRef}
        className="still-home-hero relative h-screen w-full overflow-hidden bg-black"
      >
        {/* Video background */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          data-src="/videos/hero-video.mp4"
          muted
          playsInline
          preload="none"
          loop={false}
          poster="/images/hero-fallback.jpg"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 z-10" />


        <AnimatePresence>
          {videoStatus === "loading" && (
            <LoadingScreen key="loading" progress={videoStatus === "loading" ? loadingProgress : 100} />
          )}
          {videoStatus === "error" && <ErrorScreen key="error" />}
        </AnimatePresence>

        {/* Text overlay – reduced sizes for better video visibility */}
        <div className="still-hero-content absolute inset-0 z-20 flex flex-col justify-end pb-8 sm:pb-12 md:pb-16 lg:pb-20 px-5 md:px-10 lg:px-16 pointer-events-none">
          <AnimatePresence mode="wait">
            {activeSceneData && videoStatus === "ready" && (
              <motion.div
                key={activeScene}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="still-hero-copy max-w-4xl"
              >
                <p className={`${inter.className} text-[10px] md:text-xs uppercase tracking-[0.35em] text-emerald-300 mb-3`}>
                  Scene {activeScene + 1} of {scenes.length}
                </p>
                <h2
                  className={`${caveat.className} still-hero-title relative text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight text-white mb-3 md:mb-4`}
                >
                  {activeSceneData.heading}
                  <motion.span
                    className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-teal-400 to-emerald-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "40%" }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                  />
                </h2>
                <p
                  className={`${inter.className} text-sm sm:text-base md:text-lg lg:text-xl text-white/80 font-light mb-3 max-w-2xl`}
                >
                  {activeSceneData.subtext}
                </p>
                {activeSceneData.quote && (
                  <blockquote className="border-l-4 border-emerald-400 pl-5 md:pl-8 italic text-white/70 text-sm md:text-base lg:text-lg">
                    {activeSceneData.quote}
                  </blockquote>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* SearchBar – wrapper size slightly reduced, but mobile internal layout needs SearchBar component update */}
          <div className="still-hero-search pointer-events-auto mt-4 md:mt-6 w-full max-w-md md:max-w-xl origin-left scale-[0.95] sm:scale-100">
            <SearchBar />
          </div>
        </div>

        {videoStatus === "ready" && !hasEnded && (
          <motion.div
            className="absolute bottom-4 right-4 md:bottom-8 md:right-8 z-30 flex items-center gap-2 text-white/50 text-xs pointer-events-none"
            animate={{ opacity: [0, 1, 0], y: [0, 4, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <span className="hidden sm:inline">Scroll to explore</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </motion.div>
        )}
      </div>
    </>
      )}
      <style jsx global>{`.still-video-loader,.still-video-error{background:radial-gradient(ellipse at 50% 42%,rgba(217,251,98,.095),transparent 35%),linear-gradient(145deg,#0E1510 0%,#17211B 62%,#223129 100%);color:#F1EFE6}
.still-video-loader:before,.still-video-error:before{content:"";position:absolute;inset:24px;border:1px solid rgba(168,178,164,.13);border-radius:28px;pointer-events:none}
.still-video-loader__sun{position:absolute;top:22%;left:50%;width:clamp(90px,14vw,190px);aspect-ratio:1;border-radius:50%;transform:translateX(-50%);background:radial-gradient(circle,rgba(217,251,98,.18),rgba(217,251,98,.04) 55%,transparent 72%);filter:blur(5px);animation:still-sun-breathe 5s ease-in-out infinite}
.still-video-loader__lockup{position:relative;z-index:1;width:min(78vw,460px);height:auto;filter:drop-shadow(0 16px 48px rgba(0,0,0,.2))}
.still-video-loader__caption{position:relative;z-index:1;margin-top:22px;color:#A8B2A4;font:9px/1.5 var(--st-mono);letter-spacing:.2em;text-transform:uppercase}
.still-video-loader__track{position:relative;z-index:1;width:min(160px,40vw);height:2px;margin-top:28px;background:rgba(241,239,230,.18);overflow:hidden}
.still-video-loader__track span{display:block;height:100%;width:100%;background:var(--st-volt-citron)}
.still-video-error__lockup{width:min(68vw,360px);height:auto;margin-bottom:30px}
.still-video-error__eyebrow{color:var(--st-volt-citron);font:9px var(--st-mono);letter-spacing:.2em}
.still-video-error__title{margin-top:14px;font:400 clamp(34px,5vw,56px)/1 var(--st-serif);letter-spacing:-.04em}
.still-video-error__copy{max-width:420px;margin-top:13px;color:#A8B2A4;font-size:13px;line-height:1.8}
@media(max-width:767px){.still-video-loader__lockup{width:min(82vw,380px)}
.still-video-loader__sun{top:26%}}
@media(max-width:480px){.still-video-loader:before,.still-video-error:before{inset:12px;border-radius:20px}}
@media(prefers-reduced-motion:reduce){.still-video-loader__sun{animation:none!important}}
@keyframes still-sun-breathe{0%,100%{opacity:.55;scale:.9}50%{opacity:1;scale:1.08}}
@media(prefers-reduced-motion:reduce){.still-video-loader__sun{animation:none!important}}


.hero{isolation:isolate}
`}</style>
    </>
  );
}