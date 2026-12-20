import type { ComponentProps } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import HeroQuickSlots, { HeroLiveStatusBadge } from "@/components/booking/HeroQuickSlots";
import HeroCourtRally from "@/components/booking/HeroCourtRally";
import type { QuickSlotsSummary } from "@/lib/utils/quick-slots";

type Schedule = {
    today: string;
    courts: ComponentProps<typeof HeroCourtRally>["courts"];
    summary: QuickSlotsSummary;
};

export default function LandingHero({ schedule }: { schedule?: Schedule }) {
    return (
        <section className="relative bg-[#F7F7F0] px-4 pt-12 pb-14 sm:px-6 sm:pt-16 lg:px-8">
            <div className="mx-auto w-full max-w-6xl space-y-8 sm:space-y-10">
                <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
                    <div className="flex flex-col items-center space-y-5 text-center lg:col-span-6 lg:items-start lg:text-left">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#dce5d2] bg-white px-3.5 py-2 text-xs font-bold text-[#315522] shadow-sm">
                            <span className="size-2 rounded-full bg-[#5f9d60]" />
                            GOOD PEOPLE. GREAT RALLIES.
                        </div>
                        <h1 className="max-w-xl font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#17311F] sm:text-5xl lg:text-6xl text-balance">
                            Find your people.<br />
                            <span className="text-[#729c3d]">Then find your court.</span>
                        </h1>
                        <p className="max-w-lg text-base leading-relaxed text-[#657066] sm:text-lg">
                            Pickleball is easier to love when you just show up and play. Book a court or join the next open game.
                        </p>
                        <div className="flex w-full flex-col items-center justify-center gap-3 pt-1 sm:w-auto sm:flex-row lg:justify-start">
                            <Link href="/book" className="w-full sm:w-auto">
                                <Button className="w-full cursor-pointer rounded-xl bg-[#c2f05d] px-7 py-6 text-sm font-extrabold text-[#18231b] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#d0f47c] sm:text-base">
                                    Let’s play
                                </Button>
                            </Link>
                            <Link href="/open-play" className="w-full sm:w-auto">
                                <Button variant="outline" className="w-full cursor-pointer rounded-xl border-[#d8dfd2] bg-white px-7 py-6 text-sm font-bold text-[#243628] shadow-sm transition-all hover:border-[#729c3d] hover:bg-[#f5f8ef] sm:text-base">
                                    Meet the game
                                </Button>
                            </Link>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pt-1 text-xs font-medium text-[#657066] lg:justify-start">
                            {schedule ? (
                                <HeroLiveStatusBadge summary={schedule.summary} todayISO={schedule.today} />
                            ) : (
                                <span role="status" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-bold text-[#17311F]">
                                    <span className="size-2 rounded-full bg-[#729c3d] motion-safe:animate-pulse" />
                                    Checking live openings
                                </span>
                            )}
                            <span>4 courts in Butuan City</span><span aria-hidden="true">·</span><span>GCash accepted</span>
                        </div>
                    </div>
                    <div className="flex w-full items-center justify-center lg:col-span-6">
                        <HeroCourtRally courts={schedule?.courts} summary={schedule?.summary} />
                    </div>
                </div>
                <div className="w-full rounded-2xl border border-[#e0e4dc] bg-white p-4 shadow-sm sm:p-6">
                    {schedule ? (
                        <HeroQuickSlots summary={schedule.summary} activeDate={schedule.today} todayISO={schedule.today} />
                    ) : (
                        <QuickSlotsSkeleton />
                    )}
                </div>
            </div>
        </section>
    );
}

function QuickSlotsSkeleton() {
    return (
        <div aria-hidden="true" className="mt-6 motion-safe:animate-pulse">
            <div className="mb-3.5 flex h-7 items-center gap-2">
                <span className="size-7 rounded-full bg-[#dce5d2]" />
                <span className="h-4 w-40 rounded-md bg-[#e8ecdf]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((id) => (
                    <div key={id} className="space-y-3 rounded-2xl border border-slate-200 p-4">
                        <div className="h-5 w-24 rounded-full bg-[#e8f4cf]" />
                        <div className="h-5 w-3/4 rounded-md bg-[#e8ecdf]" />
                        <div className="border-t border-slate-100 pt-2.5">
                            <div className="h-4 w-1/2 rounded-md bg-[#e8ecdf]" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
