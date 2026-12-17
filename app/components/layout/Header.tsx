"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ArrowUpRight,
  Search,
  Heart,
  MessageCircle,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import {
  dealership,
  dealershipWhatsApp,
  dealershipCall,
} from "@/app/config/dealership";
import { useFavorites } from "@/app/stores/favoriteStore";
import { useUIStore } from "@/app/stores/uiStore";

const navLinks = [
  { href: "/cars", label: "Showroom" },
  { href: "/inspections", label: "Inspections" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { setSavedDrawerOpen, setCommandSearchOpen } = useUIStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const favCount = mounted ? favorites.length : 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50">
        {/* Top Chowdeck-Style Emerald Announcement Bar (Desktop) */}
        <div
          className={`hidden md:block bg-[#0C513F] text-white/90 border-b border-white/10 transition-all duration-300 overflow-hidden ${
            scrolled ? "max-h-0 opacity-0 border-none" : "max-h-8 opacity-100"
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between t-mono text-[0.62rem]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-white font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFC501]" />
                150-Point Certified • Customs Duty Verified
              </span>
              <span className="h-3 w-px bg-white/20" />
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#FFC501]" />
                {dealership.address.display}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={dealershipCall()}
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone className="w-3 h-3 text-[#FFC501]" />
                {dealership.phone}
              </a>
              <span className="h-3 w-px bg-white/20" />
              <a
                href={dealershipWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 font-bold text-[#FFC501] hover:text-white transition-colors"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFC501] animate-pulse" />
                Live WhatsApp Desk
              </a>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div
          className={`transition-all duration-300 border-b ${
            scrolled
              ? "border-black/10 bg-white/95 backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(12,81,63,0.18)]"
              : "border-black/8 bg-white/95 backdrop-blur-md"
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 gap-3">
              {/* Brand Logo + Lagos Location Pill */}
              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href="/"
                  aria-label={`${dealership.name} home`}
                  className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C513F] rounded-xl"
                >
                  <Image
                    src="/logo-blue.png"
                    alt={`${dealership.name} logo`}
                    width={279}
                    height={156}
                    className="h-9 w-auto object-contain md:h-10"
                    priority
                  />
                </Link>

                <Link
                  href="/contact"
                  className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EE] border border-[#0C513F]/15 px-2.5 py-1 text-[0.68rem] font-bold text-[#0C513F] hover:bg-[#0C513F] hover:text-white transition-colors whitespace-nowrap"
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>Lagos, NG</span>
                </Link>
              </div>

              {/* Desktop Pill Navigation Links */}
              <nav
                aria-label="Main navigation"
                className="hidden lg:flex items-center gap-1 rounded-full border border-black/8 bg-[#F3F1EA] p-1"
              >
                {navLinks.map((link) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight whitespace-nowrap transition-all duration-200 ${
                        isActive
                          ? "bg-[#0C513F] text-white shadow-xs"
                          : "text-[#2B2B30] hover:text-[#0C513F] hover:bg-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Right Utility & CTA Cluster */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Command Search Trigger */}
                <button
                  type="button"
                  onClick={() => setCommandSearchOpen(true)}
                  aria-label="Search inventory (Ctrl+K)"
                  className="flex items-center gap-2 rounded-full border border-black/12 bg-white px-3 py-2 text-xs font-semibold text-[#2B2B30] transition-all hover:border-[#0C513F] hover:text-[#0C513F] cursor-pointer shadow-2xs"
                >
                  <Search className="h-3.5 w-3.5 text-[#0C513F] shrink-0" />
                  <span className="hidden xl:inline">Search cars...</span>
                  <kbd className="hidden 2xl:inline-block rounded bg-[#F3F1EA] px-1.5 py-0.5 t-mono text-[0.58rem] text-[#52504D]">
                    ⌘K
                  </kbd>
                </button>

                {/* Saved Garage Drawer Button */}
                <button
                  type="button"
                  onClick={() => setSavedDrawerOpen(true)}
                  aria-label={`Saved garage (${favCount} cars)`}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-black/12 bg-white text-[#141414] transition-colors hover:border-[#0C513F] hover:text-[#0C513F] cursor-pointer"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      favCount > 0 ? "fill-[#0C513F] text-[#0C513F]" : ""
                    }`}
                  />
                  {favCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFC501] px-1 t-mono text-[0.58rem] font-bold text-[#141414] border border-[#141414]/20">
                      {favCount}
                    </span>
                  )}
                </button>

                {/* WhatsApp Desk Primary Button */}
                <a
                  href={dealershipWhatsApp()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all duration-200 bg-[#FFC501] text-[#141414] hover:bg-[#eab500] border border-[#141414]/15 shadow-xs active:scale-95 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Desk</span>
                </a>

                {/* Mobile Menu Button */}
                <button
                  type="button"
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-black/12 bg-white text-[#141414] hover:bg-[#F3F1EA] transition-colors"
                  aria-label={mobileOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileOpen}
                >
                  {mobileOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Menu className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Exact Spacer for Fixed Header: 64px mobile, 96px desktop (32px top bar + 64px navbar) */}
      <div className="h-16 md:h-24" />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div
              className="absolute inset-0 bg-[#0C0C0E]/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute right-0 top-0 bottom-0 flex w-[85vw] max-w-sm flex-col bg-[#FFFDF8] shadow-2xl border-l border-black/10"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-black/10">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  aria-label={`${dealership.name} home`}
                  className="flex items-center"
                >
                  <Image
                    src="/logo-blue.png"
                    alt={`${dealership.name} logo`}
                    width={279}
                    height={156}
                    className="h-10 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-full bg-white border border-black/10 text-[#141414]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="space-y-1.5">
                  {navLinks.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between py-3.5 px-4 rounded-2xl transition-all ${
                          pathname === link.href
                            ? "bg-[#0C513F] text-white font-bold"
                            : "bg-white text-[#141414] hover:bg-[#E8F5EE] font-semibold border border-black/8"
                        }`}
                      >
                        <span className="text-sm">{link.label}</span>
                        <ArrowUpRight className="w-4 h-4 opacity-60" />
                      </Link>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl bg-[#E8F5EE] border border-[#0C513F]/15 p-4 space-y-1.5 text-xs text-[#383735]">
                  <p className="font-bold text-[#141414]">
                    {dealership.address.display}
                  </p>
                  <p>{dealership.openingHours}</p>
                  <p className="t-mono font-bold text-[#0C513F] pt-1">{dealership.phone}</p>
                </div>

                <div className="mt-6 space-y-2.5">
                  <Link
                    href="/cars"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-3.5 bg-[#FFC501] text-[#141414] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#eab500] transition-colors"
                  >
                    Browse Showroom Stock
                  </Link>
                  <a
                    href={dealershipWhatsApp()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3.5 bg-[#0C513F] text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#094032] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#FFC501]" />
                    WhatsApp Showroom
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
