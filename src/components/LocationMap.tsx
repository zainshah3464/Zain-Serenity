"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

export default function LocationMap() {
  return (
    <section className="section location-section" id="location">
      <div className="wrap location-grid">
        <div className="location-image">
          <Image
            src="/images/location/aerial-beach.jpg"
            alt="Aerial view of the Crystal Cove coastline"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          <span className="map-pin" aria-hidden="true"><MapPin size={22} /></span>
          <div className="location-image-label">
            <strong>Crystal Cove coastline</strong>
            <span>Crystal Cove, Mauritius · demo location</span>
          </div>
        </div>
        <div className="location-info">
          <div className="eyebrow">05 / FIND YOUR WAY</div>
          <h2>Somewhere<br /><em>worth finding.</em></h2>
          <p className="location-lead">The current demo defaults reference Crystal Cove, Grand Gaube, Mauritius. This is fictional sample location data and must be replaced with the real property's address and map coordinates.</p>
          <div className="location-details">
            <div className="location-detail">
              <span className="location-detail-number" aria-hidden="true">01</span>
              <div><strong>Coastal Road, Crystal Cove</strong><span>Grand Gaube, Mauritius · demo location</span></div>
            </div>
            <div className="location-detail">
              <span className="location-detail-number" aria-hidden="true">02</span>
              <div><strong>Arrival &amp; directions</strong><span>Driving, transfers and arrival guidance configured from Property Settings.</span></div>
            </div>
          </div>
          <div className="map-coords">19°59'S 57°36'E · ILLUSTRATIVE COORDINATES</div>
          <div className="location-actions">
            <a className="btn" href="https://www.google.com/maps/search/?api=1&query=Crystal+Cove%2C+Grand+Gaube%2C+Mauritius" target="_blank" rel="noreferrer">OPEN IN MAPS <ArrowUpRight size={15} /></a>
            <Link href="/contact" className="text-link">PLAN YOUR ARRIVAL <ArrowUpRight size={14} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
