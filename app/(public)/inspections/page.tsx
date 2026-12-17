import { Metadata } from "next";
import Link from "next/link";
import { dbConnect } from "@/app/lib/dbConnect";
import { Inspection } from "@/app/models/Inspection";
import { InspectionGrid } from "@/app/components/inspections/InspectionGrid";
import { dealership, dealershipWhatsApp } from "@/app/config/dealership";
import { ArrowRight, MessageCircle, Video } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video Inspections & Showroom Walkarounds",
  description:
    "Watch unedited walkaround videos and condition photos recorded on the LegitAutos Lagos lot before you visit.",
  openGraph: {
    title: "Video Inspections | LegitAutos",
    description:
      "Walkaround videos and condition photos of the cars on the LegitAutos lot.",
    url: `${dealership.siteUrl}/inspections`,
    images: ["/og-image.jpg"],
  },
  alternates: {
    canonical: `${dealership.siteUrl}/inspections`,
  },
};

async function getInspections() {
  try {
    await dbConnect();
    const inspections = await Inspection.find({ published: true })
      .sort({ order: -1, createdAt: -1 })
      .limit(48)
      .lean();

    return inspections.map((item) => {
      let thumbnailUrl = item.thumbnailUrl;
      if (item.type === "video") {
        const candidate = thumbnailUrl || item.url;
        if (candidate && /\.(mp4|mov|webm|m4v|m3u8)(\?.*)?$/i.test(candidate)) {
          thumbnailUrl = candidate.replace(/\.(mp4|mov|webm|m4v|m3u8)(\?.*)?$/i, ".jpg$2");
        }
      }
      return {
        ...item,
        _id: item._id.toString(),
        car: item.car?.toString(),
        thumbnailUrl,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export default async function InspectionsPage() {
  const inspections = await getInspections();

  return (
    <div className="min-h-screen bg-[#FFFDF8]">
      {/* Deep Emerald Showroom Hero */}
      <div className="bg-[#0C513F] text-white pt-8 pb-10 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFC501] px-3 py-1 t-mono text-[0.65rem] font-bold uppercase text-[#141414] mb-3">
              <Video className="w-3.5 h-3.5" />
              Unedited Showroom Media
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-[1.12] tracking-tight text-white">
              See &amp; Hear the Car{" "}
              <span className="text-[#FFC501]">Before You Visit.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">
              Real engine cold-starts, interior walkarounds, and condition footage of our stock in {dealership.address.city}.
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 py-10 pb-24 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
        {inspections.length > 0 ? (
          <InspectionGrid inspections={inspections} />
        ) : (
          <div className="rounded-3xl border border-black/10 bg-white p-10 text-center max-w-2xl mx-auto shadow-xs">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5EE] text-[#0C513F]">
              <Video className="h-7 w-7" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#141414]">
              Request a Live WhatsApp Video Walkaround
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#52504D]">
              Want to see any vehicle in our showroom right now? Message our sales team on WhatsApp and we will record or live-stream a custom walkaround of the exact car for you.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/cars"
                className="inline-flex items-center gap-2 rounded-full bg-[#0C513F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#094032]"
              >
                Browse Showroom Stock
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={dealershipWhatsApp(
                  `Hello ${dealership.name}, I'd like to request a video walkaround of a car in your showroom.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFC501] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#141414] transition-colors hover:bg-[#eab500]"
              >
                <MessageCircle className="h-4 w-4" />
                Request Video on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
