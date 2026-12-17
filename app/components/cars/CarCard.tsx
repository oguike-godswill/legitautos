"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Fuel,
  Settings2,
  MapPin,
  Check,
  ArrowUpRight,
  Heart,
  Camera,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Car } from "@/app/types";
import {
  formatPrice,
  formatConditionLabel,
} from "@/app/utils/format";
import { useFavorites } from "@/app/stores/favoriteStore";

interface CarCardProps {
  car: Car;
  index?: number;
  /** "default" for grid listings, "featured" for the wide highlight card. */
  variant?: "default" | "featured";
  /** Renders a larger type scale for the first card in a row. */
  priority?: boolean;
}

const STATUS_STYLES: Record<string, string> = {
  sold: "bg-[#141414]/95 text-white",
  reserved: "bg-[#FFC501] text-[#141414]",
};

export function CarCard({
  car,
  index = 0,
  variant = "default",
  priority = false,
}: CarCardProps) {
  const isFeatured = variant === "featured";
  const isSold = car.status === "sold";
  const isReserved = car.status === "reserved";
  const isUnavailable = isSold || isReserved;

  const images = car.images?.length ? car.images : ["/images/placeholder-car.jpg"];
  const [imgIdx, setImgIdx] = useState(0);

  const { toggleFavorite, favorites } = useFavorites();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const carId = car._id;
  const carHref = `/cars/${car.slug || car._id}`;
  const isSaved = mounted && favorites.includes(carId);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(carId);
  };

  const handlePrevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((prev) => (prev + 1) % images.length);
  };

  const discountPct =
    car.originalPrice && car.originalPrice > car.price
      ? Math.round(((car.originalPrice - car.price) / car.originalPrice) * 100)
      : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index, 5) * 0.04 }}
      className="group/card relative h-full"
    >
      <Link
        href={carHref}
        className={`relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-black/[0.08] bg-white p-2.5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#0C513F]/45 hover:shadow-[0_24px_48px_-16px_rgba(12,81,63,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C513F] focus-visible:ring-offset-2 ${
          isFeatured ? "lg:flex-row lg:gap-4" : ""
        }`}
      >
        {/* Inset Rounded Media Frame */}
        <div
          className={`relative shrink-0 overflow-hidden rounded-[1.25rem] bg-[#F3F1EA] ${
            isFeatured ? "aspect-[16/10] lg:aspect-auto lg:w-[54%]" : "aspect-[16/10]"
          }`}
        >
          <Image
            src={images[imgIdx] || images[0]}
            alt={`${car.year} ${car.title}`}
            fill
            priority={priority}
            className={`object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.05] ${
              isSold ? "grayscale-[65%]" : ""
            }`}
            sizes={
              isFeatured
                ? "(max-width: 1024px) 100vw, 54vw"
                : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
            }
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414]/65 via-transparent to-[#141414]/15" />

          {/* Top Left Badges */}
          <div className="absolute left-3 top-3 flex max-w-[calc(100%-5.5rem)] flex-wrap items-center gap-1.5">
            {isUnavailable && (
              <span
                className={`t-mono rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase backdrop-blur-md ${
                  STATUS_STYLES[car.status]
                }`}
              >
                {car.status}
              </span>
            )}
            {!isUnavailable && car.condition && (
              <span className="t-mono rounded-full bg-[#0C513F]/95 border border-white/15 px-2.5 py-1 text-[0.58rem] font-bold uppercase text-white backdrop-blur-md">
                {formatConditionLabel(car.condition)}
              </span>
            )}
            {!isUnavailable && discountPct && discountPct > 0 && (
              <span className="t-mono rounded-full bg-[#FFC501] px-2.5 py-1 text-[0.58rem] font-bold text-[#141414] shadow-xs">
                -{discountPct}% OFF
              </span>
            )}
            {!isUnavailable && car.featured && !discountPct && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFC501] px-2.5 py-1 t-mono text-[0.58rem] font-bold uppercase text-[#141414]">
                <Sparkles className="h-2.5 w-2.5" />
                Top Pick
              </span>
            )}
          </div>

          {/* Bottom Image Meta: Location & Photo Counter */}
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-white">
            <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-black/45 px-2.5 py-0.5 text-[0.68rem] font-semibold text-white backdrop-blur-md">
              <MapPin className="h-3 w-3 shrink-0 text-[#FFC501]" />
              <span className="truncate">{car.location}</span>
            </span>

            {images.length > 1 && (
              <span className="t-mono flex shrink-0 items-center gap-1 rounded-full bg-black/55 border border-white/15 px-2 py-0.5 text-[0.58rem] font-semibold text-white backdrop-blur-md">
                <Camera className="h-3 w-3 text-[#FFC501]" />
                {imgIdx + 1}/{images.length}
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div
          className={`flex flex-1 flex-col ${
            isFeatured ? "p-3 sm:p-5 lg:justify-center" : "px-2 pt-3.5 pb-1.5"
          }`}
        >
          {/* Brand, Year & Body Type Row */}
          <div className="flex items-center justify-between gap-2">
            <span className="t-mono text-[0.62rem] font-bold text-[#0C513F] truncate">
              {car.brand} • {car.year}
            </span>
            {car.bodyType && (
              <span className="t-mono rounded-full bg-[#E8F5EE] px-2.5 py-0.5 text-[0.56rem] font-bold uppercase text-[#0C513F]">
                {car.bodyType}
              </span>
            )}
          </div>

          {/* Vehicle Title */}
          <h3
            className={`font-display mt-1 font-bold leading-snug text-[#141414] transition-colors group-hover/card:text-[#0C513F] ${
              isFeatured
                ? "text-xl sm:text-2xl line-clamp-2"
                : "text-[1rem] sm:text-[1.05rem] line-clamp-1"
            }`}
          >
            {car.title}
          </h3>

          {/* Price & Customs Verified Row */}
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span
                className={`font-display font-bold leading-none tracking-tight text-[#0C513F] ${
                  isFeatured ? "text-3xl sm:text-4xl" : "text-xl sm:text-[1.35rem]"
                }`}
              >
                {formatPrice(car.price)}
              </span>
              {car.originalPrice && car.originalPrice > car.price && (
                <span className="t-mono text-[0.68rem] text-[#787884] line-through">
                  {formatPrice(car.originalPrice)}
                </span>
              )}
            </div>
          </div>

          {isFeatured && car.description && (
            <p className="mt-3 hidden text-sm leading-relaxed text-[#52504D] lg:line-clamp-2">
              {car.description}
            </p>
          )}

          {/* Sleek Horizontal Spec Pills */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[0.7rem] font-medium text-[#383735]">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7F4] border border-black/[0.06] px-2.5 py-1 capitalize">
              <Settings2 className="h-3 w-3 text-[#0C513F] shrink-0" />
              <span>{car.transmission}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7F4] border border-black/[0.06] px-2.5 py-1 capitalize">
              <Fuel className="h-3 w-3 text-[#0C513F] shrink-0" />
              <span>{car.fuelType}</span>
            </span>
          </div>

          {/* Bottom Divider & CTA Bar */}
          <div className="mt-auto pt-3.5">
            <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isSold
                    ? "bg-gray-100 text-[#787884]"
                    : "bg-[#E8F5EE] text-[#0C513F] group-hover/card:bg-[#0C513F] group-hover/card:text-white"
                }`}
              >
                {isSold ? "View Archive" : "Inspect Car"}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5" />
              </span>

              {isSold ? (
                <span className="t-mono flex items-center gap-1 text-[0.6rem] font-bold text-[#DC2626]">
                  <Check className="h-3 w-3" />
                  SOLD
                </span>
              ) : (
                <span className="t-mono inline-flex items-center gap-1 text-[0.6rem] font-bold text-[#0C513F]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0C513F]" />
                  DUTY PAID
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Quick Image Scrub Arrows (Desktop Hover when >1 image) */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrevImg}
            aria-label="Previous car photo"
            className="absolute left-5 top-[27%] z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#141414] opacity-0 shadow-md transition-opacity hover:bg-[#FFC501] group-hover/card:opacity-100 sm:flex cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextImg}
            aria-label="Next car photo"
            className="absolute right-5 top-[27%] z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#141414] opacity-0 shadow-md transition-opacity hover:bg-[#FFC501] group-hover/card:opacity-100 sm:flex cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Top-Right Save Button */}
      <div className="absolute right-5 top-5 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={isSaved ? "Remove from saved garage" : "Save to garage"}
          title={isSaved ? "Saved in garage" : "Save car"}
          className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 shadow-sm cursor-pointer ${
            isSaved
              ? "bg-[#0C513F] text-[#FFC501]"
              : "bg-white/95 text-[#141414] hover:bg-[#FFC501]"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
        </button>
      </div>
    </motion.article>
  );
}
