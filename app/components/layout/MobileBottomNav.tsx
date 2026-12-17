"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Home, CarFront, Heart, Phone } from "lucide-react";
import { useFavorites } from "@/app/stores/favoriteStore";
import { useUIStore } from "@/app/stores/uiStore";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { setSavedDrawerOpen, savedDrawerOpen } = useUIStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Hide on Admin pages or individual Car Detail page (which has its own StickyContact CTA bar)
  if (
    pathname.startsWith("/admin") ||
    (pathname.startsWith("/cars/") && pathname !== "/cars")
  ) {
    return null;
  }

  const favCount = mounted ? favorites.length : 0;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-black/10 bg-[#FFFDF8]/95 backdrop-blur-xl md:hidden pb-safe shadow-[0_-8px_24px_rgba(12,81,63,0.08)]"
    >
      <div className="grid grid-cols-4 items-center h-16 px-2">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 text-[0.68rem] font-semibold transition-colors ${
            pathname === "/"
              ? "text-[#0C513F]"
              : "text-[#52504D] hover:text-[#141414]"
          }`}
        >
          <span
            className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
              pathname === "/" ? "bg-[#E8F5EE]" : ""
            }`}
          >
            <Home className="h-4.5 w-4.5" />
          </span>
          <span>Home</span>
        </Link>

        <Link
          href="/cars"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 text-[0.68rem] font-semibold transition-colors ${
            pathname === "/cars"
              ? "text-[#0C513F]"
              : "text-[#52504D] hover:text-[#141414]"
          }`}
        >
          <span
            className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
              pathname === "/cars" ? "bg-[#E8F5EE]" : ""
            }`}
          >
            <CarFront className="h-4.5 w-4.5" />
          </span>
          <span>Showroom</span>
        </Link>

        <button
          type="button"
          onClick={() => setSavedDrawerOpen(!savedDrawerOpen)}
          className={`relative flex flex-col items-center justify-center gap-1 py-1.5 text-[0.68rem] font-semibold transition-colors cursor-pointer ${
            savedDrawerOpen
              ? "text-[#0C513F]"
              : "text-[#52504D] hover:text-[#141414]"
          }`}
        >
          <span
            className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
              savedDrawerOpen ? "bg-[#E8F5EE]" : ""
            }`}
          >
            <Heart className={`h-4.5 w-4.5 ${favCount > 0 ? "fill-[#0C513F] text-[#0C513F]" : ""}`} />
            {favCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFC501] border border-[#141414]/20 px-1 text-[0.58rem] font-bold text-[#141414]">
                {favCount}
              </span>
            )}
          </span>
          <span>Saved</span>
        </button>

        <Link
          href="/contact"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 text-[0.68rem] font-semibold transition-colors ${
            pathname === "/contact"
              ? "text-[#0C513F]"
              : "text-[#52504D] hover:text-[#141414]"
          }`}
        >
          <span
            className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
              pathname === "/contact" ? "bg-[#E8F5EE]" : ""
            }`}
          >
            <Phone className="h-4.5 w-4.5" />
          </span>
          <span>Contact</span>
        </Link>
      </div>
    </nav>
  );
}
