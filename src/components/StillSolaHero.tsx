"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import SearchBar from "@/components/SearchBar";

const scenes = [
  { title: "A place to pause", copy: "Explore the property profile, its room collection and the guest information that brings the stay together.", start: 0, end: 7 },
  { title: "Find your room", copy: "Compare active room options by nightly rate, guest capacity, amenities and the details that matter.", start: 7, end: 13 },
  { title: "The room details", copy: "Open a room profile to explore its gallery, features, capacity and practical information before you book.", start: 13, end: 19 },
  { title: "Choose your dates", copy: "Search with your check-in, check-out and guest count to find the right room for your stay.", start: 19, end: 25 },
  { title: "A clear reservation", copy: "Review your guest details, selected dates and price breakdown before sending a booking request.", start: 25, end: 31 },
  { title: "A considered arrival", copy: "Keep the property address, check-in details and arrival notes close as your stay approaches.", start: 31, end: 37 },
  { title: "Guest support", copy: "Send a question through the contact page and keep reservation conversations connected to your booking.", start: 37, end: 43 },
  { title: "Your guest account", copy: "Sign in to revisit your reservations and keep your guest details together in one place.", start: 43, end: 49 },
  { title: "A closer look", copy: "Browse the gallery for a visual overview of the rooms, spaces and property details.", start: 49, end: 56 },
  { title: "Stay informed", copy: "Check your booking status and review the reservation information available to your account.", start: 56, end: 63 },
  { title: "A helpful property team", copy: "Property information and guest messages make it easier to get the details you need before arrival.", start: 63, end: 70 },
  { title: "Your next chapter", copy: "When you are ready, choose a room, select your stay dates and start a reservation.", start: 70, end: 80 },
];

export default function StillSolaHero() {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [propertyHero, setPropertyHero] = useState<{ title: string; description: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/property-settings", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Hero settings unavailable");
        return response.json();
      })
      .then((settings) => {
        setPropertyHero({
          title: typeof settings.heroTitle === "string" ? settings.heroTitle.trim() : "",
          description: typeof settings.heroDescription === "string" ? settings.heroDescription.trim() : "",
        });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // The static hero copy remains available when property settings cannot be loaded.
      });

    return () => controller.abort();
  }, []);

  const loadAndPlay = useCallback(async (retryFailedSource = false) => {
    const video = videoRef.current;
    if (!video) return;

    if (retryFailedSource) {
      video.pause();
      video.removeAttribute("src");
      video.load();
      setVideoFailed(false);
    }

    if (!video.getAttribute("src")) {
      const source = video.dataset.src;
      if (source) {
        video.src = source;
        video.load();
      }
    }

    try {
      await video.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting) {
        videoRef.current?.pause();
        setPlaying(false);
        return;
      }

      const connection = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }
      ).connection;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const constrained =
        connection?.saveData === true || ["slow-2g", "2g"].includes(connection?.effectiveType || "");

      if (reducedMotion || constrained || videoFailed) return;
      void loadAndPlay();
    }, { threshold: 0.35 });

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadAndPlay, videoFailed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateScene = () => {
      const index = scenes.findIndex(
        (scene) => video.currentTime >= scene.start && video.currentTime < scene.end,
      );
      if (index >= 0) setActiveScene(index);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => {
      setVideoFailed(true);
      setPlaying(false);
    };

    video.addEventListener("timeupdate", updateScene);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("timeupdate", updateScene);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onError);
    };
  }, []);

  const selectScene = (index: number) => {
    setActiveScene(index);
    const video = videoRef.current;
    if (!video) return;

    if (videoFailed || !video.getAttribute("src")) {
      void loadAndPlay(videoFailed).then(() => {
        if (video.readyState >= 1) video.currentTime = scenes[index].start;
      });
      return;
    }

    video.currentTime = scenes[index].start;
    if (playing) void video.play().catch(() => undefined);
  };

  const baseScene = scenes[activeScene];
  const scene = activeScene === 0 && propertyHero
    ? {
        ...baseScene,
        title: propertyHero.title || baseScene.title,
        copy: propertyHero.description || baseScene.copy,
      }
    : baseScene;

  return (
    <>
      <section ref={rootRef} className="hero still-home-hero" id="topHero" aria-label="Zain's Serenity introduction">
        <div className="hero-media" aria-hidden="true">
          <Image
            className="hero-poster"
            src="/images/hero-fallback.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized
          />
          <video
            ref={videoRef}
            data-src="/videos/hero-video.mp4"
            muted
            playsInline
            preload="none"
            poster="/images/hero-fallback.jpg"
            tabIndex={-1}
          />
        </div>
        <div className="hero-grain" aria-hidden="true" />

        <div className="hero-content">
          <p className="hero-kicker">STILL · A COASTAL STATE OF MIND</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeScene}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.42, ease: [0.2, 0.72, 0.2, 1] }}
            >
              <h1>A slower way<br />to <em>feel alive.</em></h1>
              <p className="hero-copy">
                <strong className="hero-scene-name">{scene.title}</strong> — {scene.copy}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="hero-cta">
            <Link href="/rooms" className="btn btn--volt">
              EXPLORE THE STAYS <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/about" className="btn btn--outline">DISCOVER THE STORY</Link>
          </div>
        </div>

        <aside className="hero-search hero-search--booking" id="stay-search" aria-label="Find your stay">
          <p className="eyebrow">FIND YOUR STAY</p>
          <h3>Make room<br />for a little wonder.</h3>
          <SearchBar variant="hero" />
        </aside>

        <button
          type="button"
          className="hero-play"
          onClick={() => (playing ? videoRef.current?.pause() : void loadAndPlay(videoFailed))}
          aria-label={playing ? "Pause the hero film" : "Play the hero film"}
          title={playing ? "Pause film" : videoFailed ? "Retry hero film" : "Play hero film"}
        >
          {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          <span>
            {playing ? "PAUSE THE FILM" : videoFailed ? "RETRY THE FILM · 01:20" : "PLAY THE FILM · 01:20"}
          </span>
        </button>

        <div className="hero-bottom">
          <div className="scene-progress">
            <div className="scene-topline">
              <span>SCENE {String(activeScene + 1).padStart(2, "0")} / 12</span>
              <span>{videoFailed ? "FILM UNAVAILABLE · STILL IMAGE SHOWN" : "80 SECOND CINEMATIC FILM"}</span>
            </div>
            <div className="scene-rail" aria-label="Choose a film scene">
              {scenes.map((item, index) => (
                <button
                  key={item.start}
                  type="button"
                  className={index === activeScene ? "active" : ""}
                  onClick={() => selectScene(index)}
                  aria-label={`Show scene ${index + 1}: ${item.title}`}
                  aria-current={index === activeScene ? "step" : undefined}
                />
              ))}
            </div>
          </div>
          <a className="hero-scroll" href="#intro"><span className="scroll-line" />SCROLL TO EXPLORE</a>
        </div>
      </section>

      <style jsx global>{`
        @media (max-width: 767px) {
          .sola-homepage .hero.still-home-hero {
            display: flex !important;
            flex-direction: column;
            align-items: stretch;
            height: auto !important;
            min-height: 100svh !important;
            max-height: none !important;
            padding: 64px 0 72px;
            overflow: clip;
            isolation: isolate;
          }

          .sola-homepage .hero.still-home-hero .hero-media {
            position: absolute;
            inset: 0;
          }

          .sola-homepage .hero.still-home-hero .hero-media::after {
            background:
              linear-gradient(180deg, rgba(14, 21, 16, 0.34) 0%, rgba(14, 21, 16, 0.48) 42%, rgba(14, 21, 16, 0.88) 100%),
              linear-gradient(90deg, rgba(14, 21, 16, 0.28), transparent 75%);
          }

          .sola-homepage .hero.still-home-hero .hero-content {
            position: relative;
            z-index: 2;
            flex: 0 0 auto;
            width: calc(100% - 36px) !important;
            max-width: 620px;
            margin: 0 auto;
            padding: 29px 0 0 !important;
          }

          .sola-homepage .hero.still-home-hero .hero-kicker {
            margin: 0 0 15px;
            color: rgba(241, 239, 230, 0.78);
            font-size: 8px;
            letter-spacing: 0.18em;
          }

          .sola-homepage .hero.still-home-hero .hero h1,
          .sola-homepage .hero.still-home-hero h1 {
            max-width: 11ch;
            margin: 0;
            font-size: clamp(46px, 11.5vw, 64px) !important;
            line-height: 0.94 !important;
            letter-spacing: -0.065em;
            text-wrap: balance;
          }

          .sola-homepage .hero.still-home-hero .hero-copy {
            max-width: 43ch;
            margin: 13px 0 0;
            color: rgba(241, 239, 230, 0.82);
            font-size: 11px;
            line-height: 1.65;
          }

          .sola-homepage .hero.still-home-hero .hero-copy .hero-scene-name {
            color: var(--st-volt-citron);
            font-size: 10px;
          }

          .sola-homepage .hero.still-home-hero .hero-cta {
            display: grid;
            grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
            gap: 8px;
            margin-top: 18px;
          }

          .sola-homepage .hero.still-home-hero .hero-cta .btn {
            display: inline-flex;
            justify-content: center;
            align-items: center;
            min-width: 0;
            min-height: 43px;
            padding: 10px 9px;
            font-size: 8px;
            line-height: 1.25;
            letter-spacing: 0.055em;
            white-space: normal;
            text-align: center;
          }

          .sola-homepage .hero.still-home-hero .hero-search {
            position: relative !important;
            inset: auto !important;
            top: auto !important;
            right: auto !important;
            bottom: auto !important;
            left: auto !important;
            z-index: 4;
            flex: 0 0 auto;
            width: calc(100% - 36px) !important;
            max-width: 520px !important;
            margin: 22px auto 0 !important;
            padding: 18px !important;
            transform: none !important;
            border: 1px solid rgba(241, 239, 230, 0.2) !important;
            border-radius: 21px !important;
            background: rgba(13, 22, 17, 0.84) !important;
            box-shadow: 0 20px 54px rgba(0, 0, 0, 0.28);
            backdrop-filter: blur(20px);
          }

          .sola-homepage .hero.still-home-hero .hero-search > .eyebrow {
            display: flex;
            margin: 0 0 9px;
            color: var(--st-volt-citron);
            font-size: 8px;
            letter-spacing: 0.17em;
          }

          .sola-homepage .hero.still-home-hero .hero-search h3 {
            display: block !important;
            margin: 0 0 15px !important;
            color: #f1efe6 !important;
            font-size: clamp(23px, 6.2vw, 29px) !important;
            line-height: 1.02 !important;
            letter-spacing: -0.045em;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            align-items: stretch !important;
            gap: 12px 10px !important;
            width: 100% !important;
            min-width: 0;
            padding: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            backdrop-filter: none !important;
            overflow: visible !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero > .still-search-field {
            position: relative;
            display: grid;
            grid-column: auto !important;
            align-content: end;
            gap: 7px;
            width: 100% !important;
            min-width: 0;
            min-height: 0 !important;
            margin: 0;
            padding: 0 0 9px !important;
            border: 0;
            border-bottom: 1px solid rgba(241, 239, 230, 0.22) !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-field > label:not(.sr-only) {
            display: block !important;
            position: static !important;
            margin: 0;
            color: rgba(241, 239, 230, 0.62) !important;
            font: 8px/1.3 var(--st-mono) !important;
            letter-spacing: 0.14em !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-field > svg {
            left: 5px !important;
            bottom: 23px !important;
            top: auto !important;
            width: 14px;
            height: 14px;
            color: var(--st-moss-mineral) !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .react-datepicker-wrapper input {
            width: 100% !important;
            min-width: 0 !important;
            min-height: 43px !important;
            padding: 8px 22px 8px 27px !important;
            border: 0 !important;
            border-radius: 0 !important;
            background: transparent !important;
            color: #f1efe6 !important;
            font: 11px/1.3 var(--st-sans) !important;
            letter-spacing: 0;
            box-shadow: none !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .react-datepicker-wrapper input::placeholder {
            color: rgba(241, 239, 230, 0.62) !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-clear-one {
            right: 0;
            bottom: 7px;
            width: 23px;
            height: 23px;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-guests,
          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-submit {
            display: flex !important;
            grid-column: 1 / -1 !important;
            justify-self: stretch !important;
            align-self: stretch;
            width: 100% !important;
            min-width: 0 !important;
            margin: 0;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-guests {
            position: relative;
            min-height: 0 !important;
            padding: 0;
            border: 0;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-guests > svg {
            left: 12px !important;
            bottom: 17px !important;
            width: 15px;
            height: 15px;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-guests select {
            width: 100% !important;
            min-width: 0 !important;
            min-height: 49px !important;
            padding: 10px 14px 10px 39px !important;
            border: 1px solid rgba(241, 239, 230, 0.23) !important;
            border-radius: 12px !important;
            background: rgba(241, 239, 230, 0.075) !important;
            color: #f1efe6 !important;
            font: 12px var(--st-sans) !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-submit {
            display: flex !important;
            min-height: 51px !important;
            padding: 12px 18px !important;
            border: 1px solid var(--st-volt-citron) !important;
            border-radius: 999px !important;
            background: var(--st-volt-citron) !important;
            color: #17211b !important;
            font: 600 9px/1.2 var(--st-mono) !important;
            letter-spacing: 0.12em;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-error,
          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .still-search-clear-all {
            grid-column: 1 / -1 !important;
          }

          .sola-homepage .hero.still-home-hero .hero-play {
            position: absolute;
            top: 78px;
            right: 18px;
            bottom: auto !important;
            z-index: 5;
            width: 42px;
            height: 42px;
          }

          .sola-homepage .hero.still-home-hero .hero-play span { display: none; }

          .sola-homepage .hero.still-home-hero .hero-bottom {
            position: absolute;
            right: 18px;
            bottom: 17px;
            left: 18px;
            z-index: 3;
            width: auto !important;
            max-width: 520px;
            margin: 0 auto;
            transform: none !important;
          }

          .sola-homepage .hero.still-home-hero .hero-bottom .scene-topline {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            color: rgba(241, 239, 230, 0.72);
            font-size: 7px;
            letter-spacing: 0.08em;
          }

          .sola-homepage .hero.still-home-hero .hero-bottom .scene-topline span:last-child {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: right;
          }

          .sola-homepage .hero.still-home-hero .hero-scroll { display: none !important; }
          .sola-homepage .hero.still-home-hero .scene-rail { gap: 4px; }
          .sola-homepage .hero.still-home-hero .scene-rail button { min-width: 0; }
        }

        @media (max-width: 380px) {
          .sola-homepage .hero.still-home-hero .hero-content {
            width: calc(100% - 32px) !important;
            padding-top: 27px !important;
          }

          .sola-homepage .hero.still-home-hero .hero h1,
          .sola-homepage .hero.still-home-hero h1 {
            font-size: clamp(43px, 12vw, 52px) !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search {
            width: calc(100% - 28px) !important;
            margin-top: 19px !important;
            padding: 15px !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero {
            gap: 10px 8px !important;
          }

          .sola-homepage .hero.still-home-hero .hero-search .still-search-panel--hero .react-datepicker-wrapper input {
            padding-left: 25px !important;
            padding-right: 19px !important;
            font-size: 10px !important;
          }

          .sola-homepage .hero.still-home-hero .hero-cta .btn {
            font-size: 7px;
            padding-inline: 7px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sola-homepage .hero.still-home-hero .hero-media video { display: none; }
          .sola-homepage .hero.still-home-hero .hero-play { transition: none !important; }
        }
      `}</style>
    </>
  );
}
