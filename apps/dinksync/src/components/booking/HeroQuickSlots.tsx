"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Zap, ArrowRight } from "lucide-react";
import type { QuickSlotsSummary, QuickSlotCard } from "@/lib/utils/quick-slots";

export function HeroLiveStatusBadge({
    summary,
    todayISO,
}: {
    summary: QuickSlotsSummary;
    todayISO: string;
}) {
    const isTomorrow = Boolean(summary.date && summary.date > todayISO);
    const hasOpenSlots = summary.totalOpenSlots > 0;

    return (
        <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#17311F] shadow-volt-card">
            <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500" />
                {hasOpenSlots ? (
                    <span className="tabular-nums">
                        {isTomorrow
                            ? `Tomorrow · ${summary.totalOpenSlots} Open ${summary.totalOpenSlots === 1 ? "Slot" : "Slots"}`
                            : `Live Floor · ${summary.totalOpenSlots} Open ${summary.totalOpenSlots === 1 ? "Slot" : "Slots"} Today`}
                    </span>
                ) : (
                    <span>4 Master Courts · Daily 9 AM – 11 PM</span>
                )}
            </span>
        </div>
    );
}

export default function HeroQuickSlots({
    summary,
    activeDate,
    todayISO,
}: {
    summary: QuickSlotsSummary;
    activeDate: string;
    todayISO: string;
}) {
    const router = useRouter();

    if (!summary.slots || summary.slots.length === 0) {
        return null;
    }

    const isTomorrowPreview = Boolean(summary.date && summary.date > todayISO);

    const handleSelectQuickSlot = (slot: QuickSlotCard) => {
        const url = `/book?date=${encodeURIComponent(slot.date)}&selectCourt=${encodeURIComponent(slot.courtId)}&selectHour=${encodeURIComponent(slot.hour)}`;
        router.push(url);
    };

    return (
        <div className="mt-6 w-full max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-[#17311F] text-[#C2F05D]">
                        <Zap className="size-3.5" />
                    </span>
                    <h2 className="text-sm font-display font-extrabold tracking-tight text-[#17311F]">
                        {isTomorrowPreview ? "Next Open Slots Tomorrow" : "Next Open Slots Today"}
                    </h2>
                    <span className="hidden sm:inline text-xs text-slate-500 font-medium">
                        Tap a slot to jump straight into checkout
                    </span>
                </div>
                <Link
                    href="/book"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#17311F] hover:text-[#729c3d] transition-colors cursor-pointer"
                >
                    <span>Full Schedule</span>
                    <ArrowRight className="size-3.5" />
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {summary.slots.map((slot) => {
                    const badgeClasses =
                        slot.badgeTone === "rose"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : slot.badgeTone === "amber"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200";

                    return (
                        <button
                            key={`${slot.date}-${slot.courtId}-${slot.hour}`}
                            type="button"
                            onClick={() => handleSelectQuickSlot(slot)}
                            className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-volt-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#17311F] hover:bg-[#17311F] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17311F]"
                        >
                            <div className="space-y-2 w-full">
                                <div className="flex items-center justify-between gap-1.5">
                                    <span
                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold group-hover:border-[#C2F05D]/30 group-hover:bg-[#C2F05D]/15 group-hover:text-[#C2F05D] transition-colors ${badgeClasses}`}
                                    >
                                        {slot.badgeLabel}
                                    </span>
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-slate-300 tabular-nums">
                                        {slot.courtName}
                                    </span>
                                </div>

                                <div className="font-display text-base font-extrabold text-[#17311F] group-hover:text-white tabular-nums">
                                    {slot.timeLabel}
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 group-hover:border-white/10 w-full">
                                <div className="text-xs text-slate-600 group-hover:text-slate-300 tabular-nums">
                                    <span className="font-extrabold text-[#17311F] group-hover:text-white">
                                        ₱{slot.hourlyRate}
                                    </span>
                                    <span>/hr · ₱{slot.splitPerPlayer}/ea</span>
                                </div>
                                <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[#729c3d] group-hover:text-[#C2F05D] group-hover:translate-x-0.5 transition-all">
                                    Book
                                    <ArrowRight className="size-3.5" />
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

