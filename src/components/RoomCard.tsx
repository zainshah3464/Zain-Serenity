"use client";
import Image from "next/image";
import Link from "next/link";
import { trackSelectItem } from "@/lib/ga4";
import { formatCurrency } from "@/lib/formatCurrency";
import { useEffect, useState } from "react";

let propertyCurrencyPromise: Promise<string> | null = null;
function loadPropertyCurrency() {
  if (!propertyCurrencyPromise) {
    propertyCurrencyPromise = fetch("/api/property-settings", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((settings) => settings?.currency && /^[A-Z]{3}$/i.test(settings.currency) ? settings.currency.toUpperCase() : "USD")
      .catch(() => "USD");
  }
  return propertyCurrencyPromise;
}

interface RoomProps {
  _id: string;
  name: string;
  price: number;
  image: string;
  status?: string;
  isFeatured?: boolean;
  isNew?: boolean;
  rating?: number;
  roomType?: string;
  bedType?: string;
  capacity?: number;
  size?: string;
  view?: string;
  description?: string;
  discount?: number;
  index?: number;
  staySearch?: { checkIn?: string; checkOut?: string; guests?: string };
}

export default function RoomCard({ room, index = 0, staySearch }: { room: RoomProps; index?: number; staySearch?: { checkIn?: string; checkOut?: string; guests?: string } }) {
  const isMaintenance = room.status === "maintenance";
  const [currency, setCurrency] = useState("USD");
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = !imageFailed && room.image?.trim() ? room.image : "/images/hero-fallback.jpg";
  useEffect(() => {
    let active = true;
    loadPropertyCurrency().then((value) => { if (active) setCurrency(value); });
    return () => { active = false; };
  }, []);
  const discount = Math.min(100, Math.max(0, Number(room.discount || 0)));
  const displayPrice = room.price * (1 - discount / 100);
  const formattedPrice = formatCurrency(displayPrice, currency);
  const roomHrefParams = new URLSearchParams();
  if (staySearch?.checkIn) roomHrefParams.set("checkIn", staySearch.checkIn);
  if (staySearch?.checkOut) roomHrefParams.set("checkOut", staySearch.checkOut);
  if (staySearch?.guests) roomHrefParams.set("guests", staySearch.guests);
  const roomHrefQuery = roomHrefParams.toString();
  const roomHref = `/rooms/${room._id}${roomHrefQuery ? `?${roomHrefQuery}` : ""}`;

  // GA4: select_item event handler
  const handleSelect = () => {
    trackSelectItem({
      item_id: room._id,
      item_name: room.name,
      price: displayPrice,
      currency,
      item_category: room.roomType || "room",
    });
  };

  return (
    <article
      data-room-index={index}
      className={`room-card still-room-card group relative flex flex-col overflow-hidden ${isMaintenance ? "room-card--maintenance" : ""}`}
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 flex gap-1.5 z-10 flex-wrap">
        {room.isNew && (
          <span className="room-badge room-badge--new">NEW</span>
        )}
        {room.isFeatured && (
          <span className="room-badge room-badge--featured">FEATURED</span>
        )}
        {isMaintenance && (
          <span className="room-badge room-badge--maintenance">MAINTENANCE</span>
        )}
      </div>

      {/* Image container */}
      <div className="room-image relative w-full aspect-[4/3] overflow-hidden">
        <Image
          src={imageSrc}
          alt={room.name}
          onError={() => setImageFailed(true)}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-cover transition-transform duration-700 ${
            isMaintenance ? "grayscale-[30%]" : "group-hover:scale-[1.03]"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        {isMaintenance && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="bg-black/60 text-white text-xs font-semibold px-4 py-1.5 rounded-full backdrop-blur-sm">
              Under Maintenance
            </span>
          </div>
        )}
      </div>

      {/* Editorial room card: live room data, with no illustrative inventory values. */}
      <div className="room-info p-4 md:p-5 flex flex-col flex-1">
        <div className="room-card-kicker">
          <span className="meta">{(room.roomType || "ROOM").replaceAll("_", " ").toUpperCase()} / ACCOMMODATION</span>
          {room.rating !== undefined && room.rating > 0 && (
            <span className="room-rating" aria-label={`Guest rating ${room.rating} out of 5`}>
              <span aria-hidden="true">★</span> {room.rating.toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="room-card-title">
          {room.name}
        </h3>
        <p className="room-card-description">
          {room.description?.trim() || "Explore the room details, amenities and practical information for your stay."}
        </p>
        <div className="room-specs" aria-label="Room features">
          {typeof room.capacity === "number" && <span>{room.capacity} {room.capacity === 1 ? "GUEST" : "GUESTS"}</span>}
          {room.bedType?.trim() && <span>{room.bedType.replaceAll("_", " ").toUpperCase()} BED</span>}
          {room.size?.trim() && <span>{room.size}</span>}
          {room.view?.trim() && <span>{room.view}</span>}
        </div>
        <div className="room-foot">
          <div className="room-price">
            <small>FROM / NIGHT</small>
            <strong>{formattedPrice}</strong>
            {discount > 0 && <del>{formatCurrency(room.price, currency)}</del>}
          </div>
          {isMaintenance ? (
            <span className="room-unavailable">Currently unavailable</span>
          ) : (
            <Link
              href={roomHref}
              onClick={handleSelect}
              className="room-details-link"
              aria-label={`View details for ${room.name}`}
            >
              VIEW DETAILS <span className="room-link-arrow" aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}