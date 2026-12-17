import Link from "next/link";
import { Home, Car, Phone, ArrowRight, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0C513F] text-white flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-[#FFC501]/15 rounded-full blur-3xl" />
      <div className="max-w-lg w-full bg-white text-[#141414] rounded-[2rem] border-2 border-[#141414] shadow-[8px_8px_0px_#FFC501] p-8 sm:p-10 text-center relative z-10">
        <div className="w-14 h-14 rounded-2xl bg-[#E8F5EE] text-[#0C513F] flex items-center justify-center mx-auto mb-5">
          <Compass className="w-7 h-7" />
        </div>
        <span className="inline-flex items-center rounded-full bg-[#FFC501] px-3 py-1 t-mono text-[0.62rem] font-bold uppercase text-[#141414] mb-3">
          Error 404 • Off Route
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141414] mb-3">
          Vehicle or Page Not Found
        </h1>
        <p className="text-sm text-[#52504D] leading-relaxed mb-8">
          The listing or page you&apos;re looking for may have been sold, moved, or had its URL updated. Explore our live Lagos inventory below.
        </p>

        <div className="space-y-3 text-left">
          <Link
            href="/cars"
            className="group flex items-center justify-between rounded-2xl bg-[#0C513F] px-5 py-4 text-white font-semibold hover:bg-[#094032] transition-all"
          >
            <div className="flex items-center gap-3">
              <Car className="w-5 h-5 text-[#FFC501]" />
              <span className="text-sm">Browse Live Showroom Inventory</span>
            </div>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/contact"
            className="group flex items-center justify-between rounded-2xl bg-[#F8F7F4] border border-black/10 px-5 py-3.5 text-[#141414] hover:border-[#0C513F] transition-all"
          >
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#0C513F]" />
              <span className="text-sm font-semibold">Contact Lagos Showroom</span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#52504D] group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/"
            className="group flex items-center justify-between rounded-2xl bg-[#F8F7F4] border border-black/10 px-5 py-3.5 text-[#141414] hover:border-[#0C513F] transition-all"
          >
            <div className="flex items-center gap-3">
              <Home className="w-4 h-4 text-[#0C513F]" />
              <span className="text-sm font-semibold">Back to Homepage</span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#52504D] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
