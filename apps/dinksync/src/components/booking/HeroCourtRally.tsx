import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { QuickSlotsSummary } from "@/lib/utils/quick-slots";

interface CourtPreviewItem {
    id: string;
    name: string;
    hourly_rate: number;
    status?: string;
}

const COURT_GRADIENTS = [
    "linear-gradient(135deg, #315b40 0%, #527c47 100%)",
    "linear-gradient(135deg, #466c47 0%, #638b50 100%)",
    "linear-gradient(135deg, #274c39 0%, #426a48 100%)",
    "linear-gradient(135deg, #3b6047 0%, #55734c 100%)",
];

export default function HeroCourtRally({
    className = "",
    courts = [],
    summary,
}: {
    className?: string;
    courts?: CourtPreviewItem[];
    summary?: QuickSlotsSummary;
}) {
    const displayCourts: CourtPreviewItem[] =
        courts.length > 0
            ? courts.slice(0, 4)
            : [
                  { id: "c1", name: "Court 1", hourly_rate: 450, status: "Available" },
                  { id: "c2", name: "Court 2", hourly_rate: 450, status: "Available" },
                  { id: "c3", name: "Court 3", hourly_rate: 400, status: "Available" },
                  { id: "c4", name: "Court 4", hourly_rate: 400, status: "Available" },
              ];

    const loading = !summary;
    const fastestSlot = summary?.slots?.[0];
    const rallyCourt = displayCourts.find((court) => court.id === fastestSlot?.courtId)
        ?? displayCourts.find((court) => !court.status || court.status === "Available");
    const openCount = summary?.totalOpenSlots ?? 0;

    return (
        <div
            aria-busy={loading}
            className={`mx-auto w-full max-w-xl rounded-3xl bg-[#17311F] bg-court-grid p-5 sm:p-6 text-white shadow-volt-elevated ring-1 ring-white/10 ${className}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                    <span className="size-2.5 rounded-full bg-[#C2F05D] motion-safe:animate-pulse" />
                    <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white">
                        Courts &amp; live openings
                    </span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold tabular-nums bg-[#C2F05D]/15 text-[#C2F05D] ring-1 ring-[#C2F05D]/30">
                    {openCount > 0 ? `${openCount} Open ${openCount === 1 ? "Slot" : "Slots"}` : "4 Master Courts"}
                </span>
            </div>

            {/* 4 Mini Court Floor Cards */}
            <div className="grid grid-cols-2 gap-3">
                {displayCourts.map((court, idx) => {
                    const matchingSlot = summary?.slots?.find((s) => s.courtId === court.id);
                    const isMaint = court.status === "Maintenance";
                    const isUnavail = court.status === "Not Available";
                    const badgeLabel = isMaint
                        ? "Maintenance"
                        : isUnavail
                        ? "Unavailable"
                        : matchingSlot
                        ? matchingSlot.timeLabel.split(" - ")[0]
                        : "Live Floor";

                    const badgeStyle =
                        matchingSlot && !isMaint && !isUnavail
                            ? "bg-[#C2F05D] text-[#17311F]"
                            : isMaint
                            ? "bg-amber-400/20 text-amber-300"
                            : "bg-white/15 text-white";

                    const href = matchingSlot
                        ? `/book?date=${encodeURIComponent(matchingSlot.date)}&selectCourt=${encodeURIComponent(matchingSlot.courtId)}&selectHour=${encodeURIComponent(matchingSlot.hour)}`
                        : "/book";

                    return (
                        <Link
                            key={court.id}
                            inert={loading}
                            href={href}
                            className="group relative rounded-2xl p-3 overflow-hidden transition-transform duration-200 motion-safe:hover:-translate-y-0.5 ring-1 ring-white/15"
                            style={{ background: COURT_GRADIENTS[idx % COURT_GRADIENTS.length] }}
                        >
                            <svg viewBox="0 0 180 76" aria-hidden="true" className="w-full h-14 opacity-90" fill="none">
                                <rect x="4" y="4" width="172" height="68" rx="6" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
                                <line x1="90" y1="4" x2="90" y2="72" stroke="rgba(255,255,255,0.75)" strokeWidth="2" strokeDasharray="3 3" />
                                <line x1="62" y1="4" x2="62" y2="72" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
                                <line x1="118" y1="4" x2="118" y2="72" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
                                <line x1="4" y1="38" x2="62" y2="38" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
                                <line x1="118" y1="38" x2="176" y2="38" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
                                {!loading && court === rallyCourt && !isMaint && !isUnavail && (
                                    <g transform="translate(144 26)">
                                        <g stroke="#DFFF96" strokeWidth="1.2" opacity="0.9">
                                            <circle className="rally-impact" r="6" />
                                            <circle className="rally-impact" cx="-108" cy="24" r="6" />
                                        </g>
                                        <g className="rally-flight">
                                            <ellipse className="rally-shadow" cy="3" rx="5" ry="2.5" fill="#102617" opacity="0.45" />
                                            <g className="rally-ball">
                                                <circle r="5.5" fill="#C2F05D" stroke="#EAFFAC" />
                                                <path d="M-2 -1h.1 M2 -2h.1 M1 2h.1" stroke="#527C34" strokeWidth="1.8" strokeLinecap="round" />
                                            </g>
                                        </g>
                                    </g>
                                )}
                            </svg>
                            {loading ? (
                                <div aria-hidden="true" className="mt-2 flex h-8 items-center justify-between gap-1.5 motion-safe:animate-pulse">
                                    <div className="w-2/5 space-y-1.5">
                                        <div className="h-3 rounded bg-white/30" />
                                        <div className="h-2 w-3/4 rounded bg-white/20" />
                                    </div>
                                    <div className="h-5 w-1/3 rounded-full bg-white/20" />
                                </div>
                            ) : (
                                <div className="flex items-center justify-between gap-1.5 mt-2">
                                    <div className="min-w-0">
                                        <div className="text-xs font-extrabold text-white truncate">{court.name}</div>
                                        <div className="text-[11px] font-semibold text-white/75 tabular-nums">₱{court.hourly_rate}/hr</div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 tabular-nums ${badgeStyle}`}>
                                        {badgeLabel}
                                    </span>
                                </div>
                            )}
                        </Link>
                    );
                })}
            </div>

            {/* Direct Fastest Slot Jump */}
            <Link
                href={
                    fastestSlot
                        ? `/book?date=${encodeURIComponent(fastestSlot.date)}&selectCourt=${encodeURIComponent(fastestSlot.courtId)}&selectHour=${encodeURIComponent(fastestSlot.hour)}`
                        : "/book"
                }
                className="mt-4 w-full py-3 px-4 rounded-2xl bg-[#C2F05D] hover:bg-[#d0f47c] text-[#17311F] text-xs font-extrabold flex items-center justify-between gap-2 transition-colors"
            >
                <span className="truncate tabular-nums">
                    {loading ? "View Live Schedule" : fastestSlot
                        ? `Fastest slot: ${fastestSlot.courtName} · ${fastestSlot.timeLabel}`
                        : "Open Daily 9:00 AM – 11:00 PM · View Live Schedule"}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                    {fastestSlot ? `₱${fastestSlot.hourlyRate}` : "Book"}
                    <ArrowRight className="size-3.5" />
                </span>
            </Link>
        </div>
    );
}

