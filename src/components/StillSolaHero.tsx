"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SearchBar from "@/components/SearchBar";

const scenes = [
  { title: "Aerial Awakening", copy: "Drone cameras rise over Crystal Cove: turquoise shallows, volcanic cliffs and a sky that never ends.", start: 0, end: 7 },
  { title: "Rush of the Waves", copy: "Water bikes carve white arcs across the lagoon — pure energy with a backdrop of paradise.", start: 7, end: 13 },
  { title: "Sky Symphony", copy: "A choreographed drone show lights up the ocean sky, where technology dances with the sea breeze.", start: 13, end: 19 },
  { title: "Beneath the Surface", copy: "Coral gardens, shimmering schools of fish and clear water reveal another world below.", start: 19, end: 25 },
  { title: "Poolside Stillness", copy: "Infinity edges melt into the horizon while palm shadows drift across the water.", start: 25, end: 31 },
  { title: "A Table by the Sea", copy: "Candlelight, sea spray and dishes shaped by the local harvest make dinner a slow ritual.", start: 31, end: 37 },
  { title: "The Art of the Stay", copy: "Sunlit suites and thoughtful details make space for a quieter kind of luxury.", start: 37, end: 43 },
  { title: "The Estate", copy: "Water villas, winding pathways and pavilions sit gently within the landscape.", start: 43, end: 49 },
  { title: "Endless Horizon", copy: "From cliff-top sunsets to sweeping tropical canopies, the panorama never stops.", start: 49, end: 56 },
  { title: "Golden Hour", copy: "The last light turns the sky to amber as the cove settles into twilight.", start: 56, end: 63 },
  { title: "Arrival to Remember", copy: "A considered arrival begins a journey into timeless calm.", start: 63, end: 70 },
  { title: "Forever Zain’s Serenity", copy: "A story of nature, design and hospitality — waiting for your own chapter.", start: 70, end: 80 },
];

export default function StillSolaHero() {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const loadAndPlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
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
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const constrained = connection?.saveData === true || ["slow-2g", "2g"].includes(connection?.effectiveType || "");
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
      const index = scenes.findIndex((scene) => video.currentTime >= scene.start && video.currentTime < scene.end);
      if (index >= 0) setActiveScene(index);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => setVideoFailed(true);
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
    if (!video.getAttribute("src")) {
      void loadAndPlay().then(() => {
        if (video.readyState >= 1) video.currentTime = scenes[index].start;
      });
    } else {
      video.currentTime = scenes[index].start;
      if (playing) void video.play().catch(() => undefined);
    }
  };

  const scene = scenes[activeScene];

  return (
    <section ref={rootRef} className="hero" id="topHero" aria-label="Zain's Serenity introduction">
      <div className="hero-media">
        <img className="hero-poster" src="/images/hero-fallback.jpg" alt="" fetchPriority="high" />
        <video
          ref={videoRef}
          data-src="/videos/hero-video.mp4"
          muted
          playsInline
          preload="none"
          poster="/images/hero-fallback.jpg"
          aria-hidden="true"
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
            <p className="hero-copy"><strong className="hero-scene-name">{scene.title}</strong> — {scene.copy}</p>
          </motion.div>
        </AnimatePresence>
        <div className="hero-cta">
          <Link href="/rooms" className="btn btn--volt">EXPLORE THE STAYS <ArrowUpRight size={15} /></Link>
          <Link href="/about" className="btn btn--outline">DISCOVER THE STORY</Link>
        </div>
      </div>

      <aside className="hero-search" aria-label="Find your stay">
        <p className="eyebrow">FIND YOUR STAY</p>
        <h3>Make room<br />for a little wonder.</h3>
        <SearchBar />
      </aside>

      <button
        type="button"
        className="hero-play"
        onClick={() => playing ? videoRef.current?.pause() : void loadAndPlay()}
        aria-label={playing ? "Pause the hero film" : "Play the hero film"}
        title={playing ? "Pause film" : videoFailed ? "Retry hero film" : "Play hero film"}
      >
        {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        <span>{playing ? "PAUSE THE FILM" : "PLAY THE FILM · 01:20"}</span>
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
  );
}
