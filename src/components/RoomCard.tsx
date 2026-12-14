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
  discount?: number;
  index?: number;
}

export default function RoomCard({ room, index = 0 }: { room: RoomProps; index?: number }) {
  const isMaintenance = room.status === "maintenance";
  const [currency, setCurrency] = useState("USD");
  useEffect(() => {
    let active = true;
    loadPropertyCurrency().then((value) => { if (active) setCurrency(value); });
    return () => { active = false; };
  }, []);
  const discount = Math.min(100, Math.max(0, Number(room.discount || 0)));
  const displayPrice = room.price * (1 - discount / 100);
  const formattedPrice = formatCurrency(displayPrice, currency);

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
          src={room.image}
          alt={room.name}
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

      {/* Content */}
      <div className="room-info p-4 md:p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <h3 className="text-base md:text-lg font-bold text-gray-800 line-clamp-1 group-hover:text-teal-700 transition-colors">
              {room.name}
            </h3>
            <p className="text-teal-600 font-extrabold mt-1 text-lg md:text-xl">
              {formattedPrice}
              {discount > 0 && <span className="ml-2 text-xs font-medium text-slate-400 line-through">{formatCurrency(room.price, currency)}</span>}
              <span className="text-xs text-gray-500 font-normal ml-1">/night</span>
            </p>
          </div>
          {room.rating !== undefined && room.rating > 0 && (
            <span className="room-rating flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full shrink-0">
              <span className="text-sm">★</span> {room.rating}
            </span>
          )}
        </div>

        {/* Conditionally render Link or maintenance note */}
        {isMaintenance ? (
          <div className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold text-center bg-gray-100 text-gray-500 border border-gray-200 cursor-not-allowed select-none">
            Currently Unavailable
          </div>
        ) : (
          <Link
            href={`/rooms/${room._id}`}
            onClick={handleSelect}
            className="room-details-link mt-4 inline-flex items-center justify-center w-full py-2.5 rounded-xl text-sm font-semibold"
          >
            View Details
            <span className="room-link-arrow ml-1 inline-block" aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </article>
  );
}