"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

type PropertyLocation = {
  propertyName: string;
  address: string;
  checkInTime: string;
  checkOutTime: string;
  arrivalInstructions: string;
};

const defaults: PropertyLocation = {
  propertyName: "Zain’s Serenity",
  address: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius",
  checkInTime: "15:00",
  checkOutTime: "11:00",
  arrivalInstructions: "",
};

export default function LocationMap() {
  const [property, setProperty] = useState<PropertyLocation>(defaults);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/property-settings", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Property profile unavailable");
        return response.json();
      })
      .then((settings) => {
        setProperty((current) => ({
          propertyName: typeof settings.propertyName === "string" && settings.propertyName.trim() ? settings.propertyName : current.propertyName,
          address: typeof settings.address === "string" && settings.address.trim() ? settings.address : current.address,
          checkInTime: typeof settings.checkInTime === "string" && settings.checkInTime.trim() ? settings.checkInTime : current.checkInTime,
          checkOutTime: typeof settings.checkOutTime === "string" && settings.checkOutTime.trim() ? settings.checkOutTime : current.checkOutTime,
          arrivalInstructions: typeof settings.arrivalInstructions === "string" ? settings.arrivalInstructions : "",
        }));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(property.address);

  return (
    <section className="section location-section" id="location">
      <div className="wrap location-grid">
        <div className="location-image">
          <Image
            src="/images/location/aerial-beach.jpg"
            alt="Illustrative coastal setting used in the portfolio demonstration"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          <span className="map-pin" aria-hidden="true"><MapPin size={22} /></span>
          <div className="location-image-label">
            <strong>{property.propertyName}</strong>
            <span>Illustrative setting</span>
          </div>
        </div>
        <div className="location-info">
          <div className="eyebrow">05 / FIND YOUR WAY</div>
          <h2>Somewhere<br /><em>worth finding.</em></h2>
          <p className="location-lead">Use the property profile address to view the location and plan your arrival. This coastal image is illustrative; replace it with verified property photography. Contact details and arrival notes are managed from the property workspace.</p>
          <div className="location-details">
            <div className="location-detail">
              <span className="location-detail-number" aria-hidden="true">01</span>
              <div><strong>Property address</strong><span>{property.address}</span></div>
            </div>
            <div className="location-detail">
              <span className="location-detail-number" aria-hidden="true">02</span>
              <div>
                <strong>Arrival information</strong>
                <span>Check-in {property.checkInTime} · Check-out {property.checkOutTime}</span>
                {property.arrivalInstructions && <span className="location-arrival-note">{property.arrivalInstructions}</span>}
              </div>
            </div>
          </div>
          <div className="map-coords">LOCATION / PROPERTY PROFILE</div>
          <div className="location-actions">
            <a className="btn" href={mapsUrl} target="_blank" rel="noreferrer">OPEN IN MAPS <ArrowUpRight size={15} /></a>
            <Link href="/contact" className="text-link">CONTACT THE PROPERTY <ArrowUpRight size={14} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
