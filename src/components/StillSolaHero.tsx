"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import SearchBar from "@/components/SearchBar";
import styles from "./StillSolaHero.module.css";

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
      <section ref={rootRef} className={`${styles.hero} hero still-home-hero`} id="topHero" aria-label="Zain's Serenity introduction">
        <div className={`${styles.media} hero-media`} aria-hidden="true">
          <Image
            className={`${styles.poster} hero-poster`}
            src="/images/hero-fallback.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized
          />
          <video
            className={styles.video}
            ref={videoRef}
            data-src="/videos/hero-video.mp4"
            muted
            playsInline
            preload="none"
            poster="/images/hero-fallback.jpg"
            tabIndex={-1}
          />
        </div>
        <div className={`${styles.grain} hero-grain`} aria-hidden="true" />

        <div className={`${styles.content} hero-content`}>
          <p className={`${styles.kicker} hero-kicker`}>STILL · A COASTAL STATE OF MIND</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeScene}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.42, ease: [0.2, 0.72, 0.2, 1] }}
            >
              <h1 className={`${styles.title} hero-title`}>A slower way<br />to <em>feel alive.</em></h1>
              <p className={`${styles.copy} hero-copy`}>
                <strong className={`${styles.sceneName} hero-scene-name`}>{scene.title}</strong> — {scene.copy}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className={`${styles.actions} hero-cta`}>
            <Link href="/rooms" className="btn btn--volt">
              EXPLORE THE STAYS <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/about" className="btn btn--outline">DISCOVER THE STORY</Link>
          </div>
        </div>

        <aside className={`${styles.searchPanel} hero-search hero-search--booking`} id="stay-search" aria-label="Find your stay">
          <p className={`${styles.searchEyebrow} eyebrow`}>FIND YOUR STAY</p>
          <h3 className={styles.searchTitle}>Make room<br />for a little wonder.</h3>
          <SearchBar variant="hero" />
        </aside>

        <button
          type="button"
          className={`${styles.playButton} hero-play`}
          onClick={() => (playing ? videoRef.current?.pause() : void loadAndPlay(videoFailed))}
          aria-label={playing ? "Pause the hero film" : "Play the hero film"}
          title={playing ? "Pause film" : videoFailed ? "Retry hero film" : "Play hero film"}
        >
          {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          <span>
            {playing ? "PAUSE THE FILM" : videoFailed ? "RETRY THE FILM · 01:20" : "PLAY THE FILM · 01:20"}
          </span>
        </button>

        <div className={`${styles.bottom} hero-bottom`}>
          <div className={`${styles.progress} scene-progress`}>
            <div className={`${styles.sceneTopline} scene-topline`}>
              <span>SCENE {String(activeScene + 1).padStart(2, "0")} / 12</span>
              <span>{videoFailed ? "FILM UNAVAILABLE · STILL IMAGE SHOWN" : "80 SECOND CINEMATIC FILM"}</span>
            </div>
            <div className={`${styles.sceneRail} scene-rail`} aria-label="Choose a film scene">
              {scenes.map((item, index) => (
                <button
                  key={item.start}
                  type="button"
                  className={`${styles.sceneButton} ${index === activeScene ? styles.active : ""}`}
                  onClick={() => selectScene(index)}
                  aria-label={`Show scene ${index + 1}: ${item.title}`}
                  aria-current={index === activeScene ? "step" : undefined}
                />
              ))}
            </div>
          </div>
          <a className={`${styles.scroll} hero-scroll`} href="#intro"><span className="scroll-line" />SCROLL TO EXPLORE</a>
        </div>
      </section>


    </>
  );
}
