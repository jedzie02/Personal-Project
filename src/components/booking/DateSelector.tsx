"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Local-time helpers (avoids the UTC shift from toISOString)
function toISO(d: Date) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
}

export function getBookingDateUrl(iso: string, baseUrl: string = "/book") {
    return `${baseUrl}?date=${iso}#book-a-court`;
}

export default function DateSelector({
    selectedDate,
    today,
    baseUrl = "/book",
}: {
    selectedDate: string;
    today?: string;
    baseUrl?: string;
}) {
    const router = useRouter();
    const [weekOffset, setWeekOffset] = useState(0);

    const todayISO = today || toISO(new Date());
    const [tYear, tMonth, tDay] = todayISO.split("-").map(Number);

    const days = Array.from({ length: 7 }, (_, i) => {
        return new Date(tYear, tMonth - 1, tDay + weekOffset * 7 + i);
    });

    const go = (iso: string) => router.push(getBookingDateUrl(iso, baseUrl));

    return (
        <div className="flex w-full items-center gap-1.5 sm:gap-2 rounded-2xl border border-slate-200 bg-white p-2 sm:p-2.5 shadow-volt-card">
            <button
                onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))}
                disabled={weekOffset === 0}
                aria-label="Previous week"
                className={`flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 transition-colors ${
                    weekOffset === 0
                        ? "opacity-30 cursor-not-allowed text-slate-400"
                        : "text-slate-600 hover:bg-[#f1f5ea] hover:text-[#17311F] cursor-pointer"
                }`}
            >
                <ChevronLeft size={18} />
            </button>

            {/* Date cards: swipeable on mobile, 7-col grid on tablet/desktop */}
            <div className="flex sm:grid flex-1 overflow-x-auto sm:overflow-visible sm:grid-cols-7 gap-1.5 sm:gap-2 scrollbar-none snap-x snap-mandatory scroll-smooth py-0.5 touch-pan-x">
                {days.map((d) => {
                    const iso = toISO(d);
                    const isSelected = iso === selectedDate;
                    const isToday = iso === todayISO;
                    return (
                        <button
                            key={iso}
                            onClick={() => go(iso)}
                            className={`snap-center flex flex-col items-center justify-center rounded-xl px-2 sm:px-1 py-2 sm:py-2.5 min-w-[58px] sm:min-w-0 flex-1 transition-all cursor-pointer relative ${
                                isSelected
                                    ? "bg-[#17311F] text-white border-2 border-[#17311F] shadow-volt-card scale-[1.02]"
                                    : "border border-[#e0e4dc] bg-[#f7f7f0] text-[#17311F] hover:border-[#729c3d]/60 hover:bg-white"
                            }`}
                        >
                            <span
                                className={`text-[11px] font-extrabold tracking-wider uppercase flex items-center gap-1 ${
                                    isSelected ? "text-[#c2f05d]" : "text-slate-500"
                                }`}
                            >
                                {isToday ? "TODAY" : DAYS[d.getDay()]}
                                {isToday && !isSelected && (
                                    <span className="size-1.5 rounded-full bg-[#5f9d60] inline-block" />
                                )}
                            </span>
                            <span className="font-display text-lg sm:text-2xl font-extrabold leading-tight tabular-nums my-0.5">
                                {d.getDate()}
                            </span>
                            <span className={`text-[11px] font-semibold ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                                {MONTHS[d.getMonth()]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* More Dates: native date picker */}
            <label className="relative flex w-12 sm:w-24 min-h-[44px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 sm:gap-1 rounded-xl border border-[#e0e4dc] bg-[#f7f7f0] text-xs font-bold text-[#17311F] hover:border-[#729c3d] hover:bg-white transition-all py-1.5 sm:py-0">
                <CalendarDays size={18} className="text-slate-600 shrink-0" />
                <span className="hidden sm:inline text-center leading-tight">More<br />Dates</span>
                <span className="sm:hidden text-[11px] uppercase font-extrabold text-slate-600">Date</span>
                <input
                    type="date"
                    min={todayISO}
                    value={selectedDate}
                    onChange={(e) => e.target.value && go(e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label="Select custom date"
                />
            </label>

            <button
                onClick={() => setWeekOffset(weekOffset + 1)}
                aria-label="Next week"
                className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-xl border border-[#e0e4dc] text-slate-600 hover:bg-[#f1f5ea] hover:text-[#17311F] transition-colors cursor-pointer"
            >
                <ChevronRight size={18} />
            </button>
        </div>
    );
}
