"use client";

import { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Play,
  CheckCircle2,
  MapPin,
  Phone,
  MessageCircle,
  Repeat,
  FileCheck2,
  Gauge,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Car as CarIcon,
  Banknote,
  X,
  Clock,
  Flame,
  Calendar,
  Settings2,
  Heart,
  Sparkle,
  Zap,
  Award,
  CarFront,
  Ship,
  BadgePercent,
  Crown,
} from "lucide-react";
import { Car, Brand, Inspection } from "@/app/types";
import { CarCard } from "@/app/components/cars/CarCard";
import {
  dealership,
  dealershipWhatsApp,
  dealershipCall,
} from "@/app/config/dealership";
import { useInspections } from "@/app/hooks/useInspections";
import { faqs } from "@/app/config/faq";
import {
  formatPrice,
  formatCompactPrice,
  formatConditionLabel,
} from "@/app/utils/format";
import { useRecentlyViewed, useFavorites } from "@/app/stores/favoriteStore";

interface SearchFirstLandingProps {
  initialFeaturedCars: Car[];
  initialLatestCars: Car[];
  initialBrands: Brand[];
  initialTotalCars?: number;
  totalAvailableCount?: number;
}

const ORIGIN_TABS = [
  { id: "all", label: "All Stock" },
  { id: "foreign-used", label: "Foreign Used (Tokunbo)" },
  { id: "nigerian-used", label: "Nigerian Used" },
  { id: "new", label: "Brand New" },
];

const BUDGET_OPTIONS = [
  { value: "", label: "Any Budget" },
  { value: "10000000", label: "Under ₦10M" },
  { value: "20000000", label: "Under ₦20M" },
  { value: "35000000", label: "Under ₦35M" },
  { value: "60000000", label: "Under ₦60M" },
  { value: "100000000", label: "Under ₦100M" },
];

const CATEGORY_SILOS = [
  {
    title: "Luxury SUVs",
    subtitle: "Lexus, Mercedes & Range Rover",
    href: "/cars?bodyType=suv",
    bg: "bg-[#E8F5EE]",
    border: "border-[#0C513F]/15",
    badge: "bg-[#0C513F] text-white",
    iconWrap: "bg-[#0C513F] text-[#FFC501] shadow-[0_10px_20px_-6px_rgba(12,81,63,0.45)]",
    tag: "Most Popular",
    Icon: CarFront,
  },
  {
    title: "Fresh Tokunbo",
    subtitle: "Full Lagos port customs duty",
    href: "/cars?condition=foreign-used",
    bg: "bg-[#FFF4CC]",
    border: "border-[#FFC501]/40",
    badge: "bg-[#141414] text-[#FFC501]",
    iconWrap: "bg-[#141414] text-[#FFC501] shadow-[0_10px_20px_-6px_rgba(20,20,20,0.35)]",
    tag: "Duty Paid",
    Icon: Ship,
  },
  {
    title: "Under ₦20M",
    subtitle: "Smart daily drivers, inspected",
    href: "/cars?maxPrice=20000000",
    bg: "bg-[#EBF3FF]",
    border: "border-blue-500/15",
    badge: "bg-blue-600 text-white",
    iconWrap: "bg-blue-600 text-white shadow-[0_10px_20px_-6px_rgba(37,99,235,0.45)]",
    tag: "Best Value",
    Icon: BadgePercent,
  },
  {
    title: "Executive Sedans",
    subtitle: "Camry, Accord & C-Class",
    href: "/cars?bodyType=sedan",
    bg: "bg-[#FFEAE5]",
    border: "border-orange-500/15",
    badge: "bg-orange-600 text-white",
    iconWrap: "bg-orange-600 text-white shadow-[0_10px_20px_-6px_rgba(234,88,12,0.45)]",
    tag: "City Ready",
    Icon: Crown,
  },
];

const AUDIT_POINTS = [
  {
    code: "01",
    title: "OBD-II Engine & Gearbox Scan",
    desc: "Full diagnostic computer sweep on engine, transmission, ABS, and sensors before any listing goes live.",
    badge: "Zero Hidden Faults",
  },
  {
    code: "02",
    title: "Customs Duty & Title Audit",
    desc: "Every Tokunbo and Nigerian-used vehicle is cleared against official customs papers and verified ownership.",
    badge: "100% Verified Docs",
  },
  {
    code: "03",
    title: "Paint, Chassis & Flood Check",
    desc: "Micron paint-depth readings and undercarriage inspection to rule out salvage or flood history.",
    badge: "Zero Salvage",
  },
];

export function SearchFirstLanding({
  initialFeaturedCars,
  initialLatestCars,
  initialBrands,
  initialTotalCars,
  totalAvailableCount,
}: SearchFirstLandingProps) {
  const router = useRouter();
  const totalCount = totalAvailableCount ?? initialTotalCars ?? 0;
  const { data: inspectionsData } = useInspections({ limit: 4 });
  const inspections = inspectionsData?.inspections || [];

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const { favorites, toggleFavorite } = useFavorites();
  const { items: recentlyViewed } = useRecentlyViewed();
  const favCount = mounted ? favorites.length : 0;

  // Hero Showcase Carousel
  const heroCars = useMemo(() => {
    const merged = [...initialFeaturedCars, ...initialLatestCars];
    const seen = new Set<string>();
    return merged
      .filter((c) => {
        if (seen.has(c._id)) return false;
        seen.add(c._id);
        return true;
      })
      .slice(0, 4);
  }, [initialFeaturedCars, initialLatestCars]);

  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (heroCars.length <= 1 || heroPaused) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroCars.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroCars.length, heroPaused]);

  const activeHeroCar = heroCars[heroIdx] || heroCars[0];

  // Hero Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Experience Hub Tabs ("buy" | "sell" | "source")
  const [hubTab, setHubTab] = useState<"buy" | "sell" | "source">("buy");
  const [tradeModel, setTradeModel] = useState("");
  const [tradeYear, setTradeYear] = useState("2018");
  const [sourceModel, setSourceModel] = useState("");
  const [sourceBudget, setSourceBudget] = useState("₦25M – ₦45M");

  // Inventory Filter State
  const [originTab, setOriginTab] = useState("all");
  const [brandFilter, setBrandFilter] = useState("");

  // FAQ & Video Lightbox
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeVideo, setActiveVideo] = useState<Inspection | null>(null);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (maxPrice) params.set("maxPrice", maxPrice);
    const qs = params.toString();
    router.push(`/cars${qs ? `?${qs}` : ""}`);
  };

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const carText = tradeModel.trim() || "my car";
    const yearText = tradeYear ? ` (${tradeYear})` : "";
    const url = dealershipWhatsApp(
      `Hello LegitAutos, I'd like a trade-in / cash offer for ${carText}${yearText}.`
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSourceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const modelText = sourceModel.trim() || "a vehicle";
    const budgetText = sourceBudget ? ` with a budget of ${sourceBudget}` : "";
    const url = dealershipWhatsApp(
      `Hello LegitAutos, I'd like to pre-order / custom source ${modelText}${budgetText}.`
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Filtered live inventory
  const allDisplayCars = useMemo(() => {
    const merged = [...initialFeaturedCars, ...initialLatestCars];
    const seen = new Set<string>();
    return merged.filter((c) => {
      if (seen.has(c._id)) return false;
      seen.add(c._id);
      if (originTab !== "all" && c.condition !== originTab) return false;
      if (brandFilter && c.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
      return true;
    });
  }, [initialFeaturedCars, initialLatestCars, originTab, brandFilter]);

  const topBrands = useMemo(() => {
    return initialBrands.filter((b) => b.carCount > 0).slice(0, 8);
  }, [initialBrands]);

  return (
    <div className="bg-[#FFFDF8] text-[#141414]">
      {/* =====================================================================
          1. CHOWDECK-STYLE DEEP EMERALD HERO SECTION
      ===================================================================== */}
      <section className="relative overflow-hidden bg-[#0C513F] text-white pt-5 pb-8 sm:pt-7 sm:pb-11">
        {/* Decorative Ambient Glow & Subtle Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full bg-[#FFC501]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-32 h-[380px] w-[380px] rounded-full bg-emerald-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-center">
            {/* LEFT COLUMN: Headline, Chunky Search Pill & Quick Chips */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              {/* Live Status Pill */}
              <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 sm:px-3.5 sm:py-1.5 backdrop-blur-md">
                <span className="flex h-2 w-2 rounded-full bg-[#FFC501] animate-pulse shrink-0" />
                <span className="t-mono text-[0.58rem] sm:text-[0.65rem] font-bold text-white">
                  LAGOS SHOWROOM LIVE • {totalCount}+ VERIFIED CARS
                </span>
                {favCount > 0 && (
                  <span className="rounded-full bg-[#FFC501] px-2 py-0.5 t-mono text-[0.56rem] sm:text-[0.6rem] font-semibold text-[#141414]">
                    {favCount} SAVED
                  </span>
                )}
              </div>

              {/* Bold Chowdeck-Inspired Display Headline */}
              <h1 className="mt-4 sm:mt-5 font-display text-[1.9rem] sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-tight text-white">
                Drive What’s Verified.{" "}
                <span className="text-[#FFC501] inline-block">Zero Guesswork.</span>
              </h1>

              <p className="mt-3 sm:mt-4 max-w-xl text-sm sm:text-lg text-white/85 leading-relaxed">
                Shop inspected <strong className="text-white">Tokunbo</strong>,{" "}
                <strong className="text-white">Nigerian Used</strong>, and{" "}
                <strong className="text-white">Brand New</strong> cars in Lagos. Backed by a 150-point OBD-II check, full customs papers, and live walkaround videos.
              </p>

              {/* Iconic Chowdeck-Style Chunky White Search Pill Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-5 sm:mt-7 rounded-2xl bg-white p-1.5 sm:p-2 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)] border-2 border-[#141414] flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <Search className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#0C513F]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Toyota, Lexus, Benz, Camry..."
                    className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#141414] placeholder:text-[#787884] focus:outline-none"
                  />
                </div>

                <div className="h-px sm:h-8 w-full sm:w-px bg-black/10" />

                <div className="relative flex items-center px-3 py-1.5 sm:w-44">
                  <Banknote className="h-4 w-4 shrink-0 text-[#0C513F] mr-2" />
                  <select
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    aria-label="Maximum budget"
                    className="w-full appearance-none bg-transparent text-xs font-bold text-[#141414] focus:outline-none cursor-pointer pr-5"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#52504D]" />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC501] px-5 sm:px-6 py-3 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-[#141414] hover:bg-[#eab500] transition-all active:scale-95 cursor-pointer shrink-0 border border-[#141414]/20"
                >
                  <span>Explore Stock</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Quick-Tap Filter Chips */}
              <div className="mt-3.5 sm:mt-4 flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-hide sm:flex-wrap">
                <span className="t-mono shrink-0 text-[0.6rem] sm:text-[0.62rem] text-white/65 mr-0.5 sm:mr-1">
                  TRENDING:
                </span>
                {[
                  { label: "Fresh Tokunbo", href: "/cars?condition=foreign-used" },
                  { label: "SUVs & 4x4", href: "/cars?bodyType=suv" },
                  { label: "Under ₦20M", href: "/cars?maxPrice=20000000" },
                  { label: "Toyota", href: "/cars?brand=Toyota" },
                  { label: "Lexus", href: "/cars?brand=Lexus" },
                ].map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    className="shrink-0 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[0.7rem] sm:text-xs font-semibold text-white hover:bg-[#FFC501] hover:text-[#141414] hover:border-[#FFC501] transition-colors"
                  >
                    {chip.label}
                  </Link>
                ))}
              </div>

              {/* 3 Trust Guarantees */}
              <div className="mt-4 sm:mt-6 grid grid-cols-3 gap-2 sm:gap-3 pt-4 sm:pt-5 border-t border-white/15">
                <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-2">
                  <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC501]/15 text-[#FFC501]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.68rem] sm:text-xs font-bold text-white leading-tight">150-Point Audit</p>
                    <p className="hidden sm:block text-[0.68rem] text-white/65 truncate">OBD-II Verified</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-2">
                  <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC501]/15 text-[#FFC501]">
                    <FileCheck2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.68rem] sm:text-xs font-bold text-white leading-tight">Customs Paid</p>
                    <p className="hidden sm:block text-[0.68rem] text-white/65 truncate">100% Genuine Docs</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-2">
                  <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC501]/15 text-[#FFC501]">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.68rem] sm:text-xs font-bold text-white leading-tight">24h Buyout</p>
                    <p className="hidden sm:block text-[0.68rem] text-white/65 truncate">Instant Trade-In</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Chowdeck-Style Featured Showroom Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
            >
              {activeHeroCar ? (
                <div className="relative">
                  {/* Sleek Inset-Image Spotlight Card */}
                  <div className="overflow-hidden rounded-[2rem] bg-white p-2.5 sm:p-3 text-[#141414] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.45)] ring-1 ring-white/25">
                    {/* Inset Rounded Image Viewport */}
                    <div className="relative h-[200px] sm:h-[240px] lg:h-[255px] w-full rounded-[1.4rem] bg-[#F3F1EA] overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeHeroCar._id}
                          initial={{ opacity: 0.35, scale: 1.04 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0.35 }}
                          transition={{ duration: 0.35 }}
                          className="absolute inset-0"
                        >
                          <Image
                            src={
                              activeHeroCar.images?.[0] || "/images/placeholder-car.jpg"
                            }
                            alt={activeHeroCar.title}
                            fill
                            priority
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                          />
                        </motion.div>
                      </AnimatePresence>

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/25" />

                      {/* Top Overlay Bar */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFC501] px-2.5 py-1 t-mono text-[0.58rem] sm:text-[0.62rem] font-bold text-[#141414] shadow-sm">
                            <Flame className="h-3 w-3" />
                            HOT PICK #{heroIdx + 1}
                          </span>
                          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#0C513F]/90 backdrop-blur-md px-2.5 py-1 t-mono text-[0.58rem] font-semibold text-white border border-white/15">
                            {formatConditionLabel(activeHeroCar.condition)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(activeHeroCar._id)}
                            aria-label="Save spotlight car"
                            className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full backdrop-blur-md shadow-sm transition-all cursor-pointer ${
                              mounted && favorites.includes(activeHeroCar._id)
                                ? "bg-[#0C513F] text-[#FFC501]"
                                : "bg-white/90 text-[#141414] hover:bg-[#FFC501]"
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                                mounted && favorites.includes(activeHeroCar._id)
                                  ? "fill-current"
                                  : ""
                              }`}
                            />
                          </button>

                          {heroCars.length > 1 && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setHeroIdx(
                                    (prev) => (prev - 1 + heroCars.length) % heroCars.length
                                  )
                                }
                                aria-label="Previous spotlight"
                                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 text-[#141414] backdrop-blur-md shadow-sm hover:bg-[#FFC501] transition-colors cursor-pointer"
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setHeroIdx((prev) => (prev + 1) % heroCars.length)
                                }
                                aria-label="Next spotlight"
                                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 text-[#141414] backdrop-blur-md shadow-sm hover:bg-[#FFC501] transition-colors cursor-pointer"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom Image Overlay: Location & Slide Dots */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                        <span className="inline-flex max-w-[60%] items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[0.68rem] sm:text-xs font-medium backdrop-blur-md border border-white/10">
                          <MapPin className="h-3 w-3 shrink-0 text-[#FFC501]" />
                          <span className="truncate">{activeHeroCar.location}</span>
                        </span>

                        {heroCars.length > 1 && (
                          <div className="flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
                            {heroCars.map((c, idx) => (
                              <button
                                key={c._id}
                                type="button"
                                onClick={() => setHeroIdx(idx)}
                                aria-label={`View spotlight ${idx + 1}`}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  idx === heroIdx
                                    ? "w-5 bg-[#FFC501]"
                                    : "w-1.5 bg-white/50 hover:bg-white"
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Sleek Card Details */}
                    <div className="px-2 pt-3.5 pb-1.5 sm:px-3 sm:pt-4 sm:pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="t-mono text-[0.62rem] font-bold text-[#0C513F]">
                          {activeHeroCar.brand} • {activeHeroCar.year}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5EE] px-2.5 py-0.5 text-[0.65rem] font-semibold text-[#0C513F]">
                          <CheckCircle2 className="h-3 w-3" />
                          150-Point Audited
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h2 className="font-display text-lg sm:text-[1.35rem] font-bold text-[#141414] truncate max-w-full">
                          {activeHeroCar.title}
                        </h2>
                        <div className="flex items-baseline gap-2 shrink-0">
                          <p className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#0C513F] leading-none">
                            {formatPrice(activeHeroCar.price)}
                          </p>
                          {activeHeroCar.originalPrice &&
                            activeHeroCar.originalPrice > activeHeroCar.price && (
                              <p className="t-mono text-[0.65rem] text-[#787884] line-through">
                                {formatPrice(activeHeroCar.originalPrice)}
                              </p>
                            )}
                        </div>
                      </div>

                      {/* Sleek Spec Pills */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[0.7rem] font-medium text-[#383735]">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7F4] border border-black/[0.06] px-2.5 py-1 capitalize">
                          <Settings2 className="h-3 w-3 text-[#0C513F]" />
                          {activeHeroCar.transmission}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8F7F4] border border-black/[0.06] px-2.5 py-1 capitalize">
                          <Sparkles className="h-3 w-3 text-[#0C513F]" />
                          {activeHeroCar.fuelType}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#E8F5EE] px-2.5 py-1 text-[#0C513F] font-semibold">
                          <ShieldCheck className="h-3 w-3" />
                          Customs Paid
                        </span>
                      </div>

                      {/* Action Row */}
                      <div className="mt-3.5 flex items-center gap-2">
                        <Link
                          href={`/cars/${activeHeroCar.slug || activeHeroCar._id}`}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C513F] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#094032] transition-all shadow-sm active:scale-95"
                        >
                          <span>View Vehicle</span>
                          <ArrowUpRight className="h-4 w-4 text-[#FFC501]" />
                        </Link>
                        <a
                          href={dealershipWhatsApp(
                            `Hello LegitAutos, I'm interested in the ${activeHeroCar.year} ${activeHeroCar.title} (${formatPrice(activeHeroCar.price)}). Is it available for inspection?`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#FFC501] px-4 sm:px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#141414] hover:bg-[#eab500] transition-colors shadow-xs"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Sleek 4-Card Selector Strip */}
                  {heroCars.length > 1 && (
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {heroCars.map((car, i) => {
                        const isSelected = i === heroIdx;
                        return (
                          <button
                            key={car._id}
                            type="button"
                            onClick={() => setHeroIdx(i)}
                            className={`group relative overflow-hidden flex items-center gap-2 rounded-md sm:rounded-lg p-1 sm:p-1.5 text-left transition-all cursor-pointer border backdrop-blur-md ${
                              isSelected
                                ? "bg-white text-[#141414] border-[#FFC501] shadow-lg"
                                : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                            }`}
                          >
                            <div className="relative h-14 sm:h-12 w-full sm:w-12 shrink-0 overflow-hidden rounded-[4px] sm:rounded-md bg-black/20">
                              <Image
                                src={car.images?.[0] || "/images/placeholder-car.jpg"}
                                alt={car.title}
                                fill
                                className="object-cover"
                                sizes="96px"
                              />
                            </div>
                            <div className="min-w-0 hidden sm:block">
                              <p className="truncate text-[0.68rem] font-bold leading-tight">
                                {car.brand} {car.model}
                              </p>
                              <p
                                className={`t-mono text-[0.6rem] mt-0.5 ${
                                  isSelected ? "text-[#0C513F]" : "text-[#FFC501]"
                                }`}
                              >
                                {formatCompactPrice(car.price)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-[2rem] bg-white/10 border border-white/15 p-10 text-center">
                  <CarIcon className="h-10 w-10 text-[#FFC501] mx-auto mb-3" />
                  <p className="font-bold text-white">Showroom stock loading...</p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. CHOWDECK-STYLE COLORFUL CATEGORY SILOS
      ===================================================================== */}
      <section className="py-8 sm:py-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EE] px-3 py-1 t-mono text-[0.65rem] font-bold text-[#0C513F]">
              <Sparkles className="h-3.5 w-3.5" />
              CURATED COLLECTIONS
            </span>
            <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#141414]">
              Pick Your Perfect Ride
            </h2>
          </div>
          <Link
            href="/cars"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0C513F] hover:underline"
          >
            View All Stock <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {CATEGORY_SILOS.map((silo, i) => {
            const Icon = silo.Icon;
            return (
              <motion.div
                key={silo.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
              >
                <Link
                  href={silo.href}
                  className={`group flex flex-col h-full rounded-3xl ${silo.bg} border ${silo.border} p-4 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5">
                    <span
                      className={`flex h-11 w-11 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl ${silo.iconWrap} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2.2]" />
                    </span>
                    <span
                      className={`self-start shrink-0 rounded-full px-2.5 py-1 t-mono text-[0.55rem] sm:text-[0.6rem] font-semibold ${silo.badge}`}
                    >
                      {silo.tag}
                    </span>
                  </div>
                  <div className="mt-4 sm:mt-5 flex flex-1 flex-col">
                    <h3 className="font-display text-base sm:text-xl font-bold text-[#141414] group-hover:text-[#0C513F] transition-colors">
                      {silo.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#52504D]">
                      {silo.subtitle}
                    </p>
                    <div className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#141414]">
                      <span>Browse</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </Link>
            </motion.div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. LIVE LAGOS INVENTORY SHOWCASE
      ===================================================================== */}
      <section className="py-8 sm:py-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4CC] px-3 py-1 t-mono text-[0.65rem] font-bold text-[#141414]">
              <CarIcon className="h-3.5 w-3.5 text-[#0C513F]" />
              SHOWROOM INVENTORY
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#141414]">
              Fresh on the Lagos Lot
            </h2>
          </div>

          {/* Origin Pill Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide sm:flex-wrap">
            {ORIGIN_TABS.map((tab) => {
              const active = originTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOriginTab(tab.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? "bg-[#0C513F] text-white border-[#0C513F] shadow-sm"
                      : "bg-white text-[#2B2B30] border-black/10 hover:border-[#0C513F]/40"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand Quick Filter Strip */}
        {topBrands.length > 0 && (
          <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              type="button"
              onClick={() => setBrandFilter("")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer border ${
                brandFilter === ""
                  ? "bg-[#141414] text-white border-[#141414]"
                  : "bg-white text-[#52504D] border-black/10 hover:border-black/25"
              }`}
            >
              All Makes
            </button>
            {topBrands.map((b) => {
              const active = brandFilter.toLowerCase() === b.name.toLowerCase();
              return (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setBrandFilter(active ? "" : b.name)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer border ${
                    active
                      ? "bg-[#0C513F] text-white border-[#0C513F]"
                      : "bg-white text-[#2B2B30] border-black/10 hover:border-[#0C513F]/40"
                  }`}
                >
                  <span>{b.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 t-mono text-[0.58rem] ${
                      active ? "bg-[#FFC501] text-[#141414]" : "bg-[#F3F1EA] text-[#52504D]"
                    }`}
                  >
                    {b.carCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Inventory Grid */}
        {allDisplayCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {allDisplayCars.slice(0, 8).map((car, idx) => (
              <CarCard key={car._id} car={car} index={idx} priority={idx < 2} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-black/10 bg-white p-12 text-center">
            <p className="text-sm font-bold text-[#52504D]">
              No vehicles match this filter right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setOriginTab("all");
                setBrandFilter("");
              }}
              className="mt-3 rounded-full bg-[#0C513F] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        <div className="mt-7 text-center">
          <Link
            href="/cars"
            className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-8 py-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#0C513F] transition-colors shadow-lg"
          >
            <span>Browse Full Showroom ({totalCount}+ Cars)</span>
            <ArrowRight className="h-4 w-4 text-[#FFC501]" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          4. CHOWDECK-STYLE INTERACTIVE EXPERIENCE HUB (BUY / SELL / SOURCE)
      ===================================================================== */}
      <section className="py-8 sm:py-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl sm:rounded-[2.25rem] bg-[#141414] text-white p-5 sm:p-8 lg:p-10 border-2 border-[#141414] shadow-2xl overflow-hidden relative">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 pb-6 sm:pb-8 border-b border-white/10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC501] px-3 py-1 t-mono text-[0.65rem] font-semibold text-[#141414]">
                <Sparkle className="h-3.5 w-3.5" />
                ALL-IN-ONE PLATFORM
              </span>
              <h2 className="mt-3 font-display text-2xl sm:text-4xl font-bold text-white">
                Buy, Swap, or Pre-Order Seamlessly.
              </h2>
            </div>

            {/* Pill Switcher */}
            <div className="grid grid-cols-3 sm:inline-flex gap-1.5 rounded-2xl bg-white/10 p-1.5 border border-white/10">
              {(
                [
                  { id: "buy", label: "150-Point Audit", shortLabel: "Audit", icon: ShieldCheck },
                  { id: "sell", label: "Sell / Trade-In", shortLabel: "Sell / Swap", icon: Repeat },
                  { id: "source", label: "Custom Import", shortLabel: "Import", icon: CompassIcon },
                ] as const
              ).map((t) => {
                const active = hubTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHubTab(t.id)}
                    className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-4 py-2 sm:py-2.5 text-[0.7rem] sm:text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-[#FFC501] text-[#141414] shadow-md"
                        : "text-white/75 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <t.icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="sm:hidden truncate">{t.shortLabel}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            {hubTab === "buy" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {AUDIT_POINTS.map((item) => (
                  <div
                    key={item.code}
                    className="rounded-2xl bg-white/[0.06] border border-white/10 p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="t-mono text-xs font-bold text-[#FFC501]">
                          STEP {item.code}
                        </span>
                        <span className="rounded-full bg-[#0C513F] px-2.5 py-0.5 t-mono text-[0.6rem] font-bold text-white">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs text-white/70 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hubTab === "sell" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Get an Instant Cash Offer or Upgrade Your Keys in 24 Hours.
                  </h3>
                  <p className="mt-2.5 text-sm text-white/75 leading-relaxed">
                    Skip unreliable classifieds. Bring your car to our Lagos inspection bay for a quick 30-minute appraisal and receive instant bank transfer or trade-in credit.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3 text-xs text-white/85">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#FFC501]" />
                      Direct Bank Transfer
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#FFC501]" />
                      Zero Broker Commissions
                    </span>
                  </div>
                </div>
                <form
                  onSubmit={handleTradeSubmit}
                  className="lg:col-span-6 rounded-2xl bg-white/10 border border-white/15 p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={tradeModel}
                      onChange={(e) => setTradeModel(e.target.value)}
                      placeholder="Car make & model (e.g. 2018 Camry)"
                      className="sm:col-span-2 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#141414] placeholder:text-[#787884] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={tradeYear}
                      onChange={(e) => setTradeYear(e.target.value)}
                      placeholder="Year"
                      className="rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#141414] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#FFC501] py-3.5 text-xs font-bold uppercase tracking-wider text-[#141414] hover:bg-[#eab500] transition-colors cursor-pointer"
                  >
                    Start Free Valuation →
                  </button>
                </form>
              </div>
            )}

            {hubTab === "source" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Looking for a Specific Spec? We Source &amp; Clear Directly for You.
                  </h3>
                  <p className="mt-2.5 text-sm text-white/75 leading-relaxed">
                    Tell us your exact trim, color, and budget. We source clean-title vehicles from US &amp; Canadian auctions, handle shipping, Lagos port clearing, and deliver with full customs papers.
                  </p>
                </div>
                <form
                  onSubmit={handleSourceSubmit}
                  className="lg:col-span-6 rounded-2xl bg-white/10 border border-white/15 p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={sourceModel}
                      onChange={(e) => setSourceModel(e.target.value)}
                      placeholder="Desired car (e.g. 2022 GLE 450)"
                      className="rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#141414] placeholder:text-[#787884] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={sourceBudget}
                      onChange={(e) => setSourceBudget(e.target.value)}
                      placeholder="Target budget"
                      className="rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#141414] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#FFC501] py-3.5 text-xs font-bold uppercase tracking-wider text-[#141414] hover:bg-[#eab500] transition-colors cursor-pointer"
                  >
                    Submit Sourcing Request →
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. WALKAROUND VIDEO REELS (WATCH BEFORE YOU VISIT)
      ===================================================================== */}
      {inspections.length > 0 && (
        <section className="py-8 sm:py-12 bg-[#0C513F] text-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5 sm:mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC501] px-3 py-1 t-mono text-[0.65rem] font-semibold text-[#141414]">
                  <Play className="h-3.5 w-3.5 fill-current" />
                  UNEDITED WALKAROUNDS
                </span>
                <h2 className="mt-2.5 font-display text-2xl sm:text-4xl font-bold text-white">
                  See &amp; Hear It Before You Visit
                </h2>
              </div>
              <Link
                href="/inspections"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FFC501] hover:text-[#141414] transition-colors"
              >
                <span>All Inspection Videos</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {inspections.map((vid, idx) => (
                <motion.button
                  key={vid._id}
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="group relative aspect-[9/12] w-full rounded-3xl overflow-hidden bg-[#141414] border-2 border-white/15 text-left cursor-pointer hover:border-[#FFC501] transition-all"
                >
                  {vid.type === "video" ? (
                    <video
                      src={vid.url}
                      poster={vid.thumbnailUrl || undefined}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
                    />
                  ) : (
                    <Image
                      src={vid.url}
                      alt={vid.title}
                      fill
                      className="object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
                      sizes="(max-width: 640px) 100vw, 25vw"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                  <div className="absolute top-3.5 left-3.5">
                    <span className="t-mono rounded-full bg-[#141414]/80 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[0.58rem] font-bold text-[#FFC501]">
                      {vid.carTitle || "Lagos Audit"}
                    </span>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-14 w-14 rounded-full bg-[#FFC501] text-[#141414] flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="font-display text-sm font-semibold text-white line-clamp-1">
                      {vid.title}
                    </p>
                    {vid.description && (
                      <p className="text-xs text-white/70 line-clamp-1 mt-0.5">
                        {vid.description}
                      </p>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          6. RECENTLY VIEWED (IF ANY)
      ===================================================================== */}
      {mounted && recentlyViewed.length > 0 && (
        <section className="py-6 sm:py-8 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl font-bold text-[#141414] flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#0C513F]" />
              Recently Viewed
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
            {recentlyViewed.slice(0, 5).map((item) => (
              <Link
                key={item._id}
                href={`/cars/${item.slug || item._id}`}
                className="group rounded-2xl bg-white border border-black/10 p-2.5 hover:border-[#0C513F] transition-all"
              >
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#F3F1EA]">
                  <Image
                    src={item.image || "/images/placeholder-car.jpg"}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                    sizes="220px"
                  />
                </div>
                <p className="mt-2 truncate text-xs font-bold text-[#141414]">
                  {item.title}
                </p>
                <p className="t-mono text-[0.65rem] font-bold text-[#0C513F]">
                  {formatPrice(item.price)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          7. FAQ & LAGOS SHOWROOM VISIT
      ===================================================================== */}
      <section className="py-8 sm:py-12 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Visit Showroom Card */}
          <div className="lg:col-span-5 rounded-[2rem] bg-[#E8F5EE] border-2 border-[#0C513F]/20 p-7 sm:p-9">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C513F] px-3 py-1 t-mono text-[0.62rem] font-bold text-[#FFC501]">
              <Award className="h-3.5 w-3.5" />
              LAGOS SHOWROOM
            </span>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#141414]">
              Inspect in Person or Book a Live Video Call.
            </h2>
            <p className="mt-2.5 text-sm text-[#383735] leading-relaxed">
              Visit our showroom in Lagos for a physical test drive, or schedule a live WhatsApp video walkaround from anywhere in Nigeria.
            </p>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 border border-black/8">
                <MapPin className="h-5 w-5 text-[#0C513F] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#141414]">{dealership.address.display}</p>
                  <p className="text-xs text-[#6E6C68]">Private inspection bay open Mon–Sat</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 border border-black/8">
                <Phone className="h-5 w-5 text-[#0C513F] shrink-0" />
                <a href={dealershipCall()} className="font-bold text-[#141414] hover:text-[#0C513F]">
                  {dealership.phone}
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={dealershipWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#0C513F] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#094032] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#FFC501]" />
                Chat on WhatsApp
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white border border-black/15 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#141414] hover:border-[#0C513F] transition-colors"
              >
                Get Directions
              </Link>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="lg:col-span-7">
            <span className="t-mono text-xs font-bold text-[#0C513F]">
              COMMON QUESTIONS
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#141414] mb-6">
              Everything You Need to Know
            </h2>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? "border-[#0C513F] bg-white shadow-sm"
                        : "border-black/10 bg-white hover:border-black/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left cursor-pointer"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#141414]">
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen
                            ? "bg-[#0C513F] text-white"
                            : "bg-[#F3F1EA] text-[#141414]"
                        }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-5 text-sm text-[#52504D] leading-relaxed">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          WALKAROUND VIDEO LIGHTBOX
      ===================================================================== */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActiveVideo(null)}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[#141414] border border-white/15 overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <div>
                  <span className="t-mono text-[0.58rem] text-[#FFC501] block">
                    {activeVideo.carTitle || "Showroom Inspection"}
                  </span>
                  <h4 className="font-display text-sm font-bold text-white">
                    {activeVideo.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video"
                  className="p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="aspect-[9/14] bg-black relative">
                {activeVideo.type === "video" ? (
                  <video
                    src={activeVideo.url}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Image
                    src={activeVideo.url}
                    alt={activeVideo.title}
                    fill
                    className="object-contain"
                  />
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-3 bg-[#141414]">
                <p className="text-xs text-white/75 line-clamp-2">
                  {activeVideo.description || activeVideo.title}
                </p>
                <a
                  href={dealershipWhatsApp(
                    `Hello LegitAutos, I just watched the "${activeVideo.title}" inspection clip and would like more details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-[#FFC501] px-4 py-2 text-xs font-semibold text-[#141414]"
                >
                  Inquire
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CompassIcon({ className }: { className?: string }) {
  return <Sparkles className={className} />;
}
