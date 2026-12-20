import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import DateSelector from "@/components/booking/DateSelector";
import BookingGrid from "@/components/booking/BookingGrid";
import { getBookingGridForDate } from "@/lib/services/booking-grid.service";
import { createClient } from "@/lib/supabase/server";
import { getManilaNow } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

type PageProps = {
    searchParams?: Promise<{
        date?: string;
        error?: string;
        selectCourt?: string;
        selectHour?: string;
    }>;
};

export default async function BookPage({ searchParams }: PageProps) {
    const params = searchParams ? await searchParams : {};
    const today = getManilaNow().todayISO;
    const date = params?.date || today;
    const error = params?.error;
    const selectCourt = params?.selectCourt;
    const selectHour = params?.selectHour;

    let rawCourts: any[] = [];
    let gridData: any = null;

    try {
        const supabase = await createClient();
        const [{ data }, grid] = await Promise.all([
            supabase
                .from("courts")
                .select("id, name, status, is_active, hourly_rate")
                .eq("is_active", true)
                .order("name", { ascending: true }),
            getBookingGridForDate(date),
        ]);
        rawCourts = data || [];
        gridData = grid;
    } catch (err) {
        console.error("Failed to load courts or schedule for /book:", err);
    }

    const courts = (rawCourts ?? [])
        .filter((c: any) => c.is_active !== false && c.status !== "Deactivated" && c.status !== "Not Available")
        .map((c: any) => ({
            id: c.id,
            name: c.name,
            hourly_rate: c.hourly_rate != null ? Number(c.hourly_rate) : 300,
            status: c.status === "Maintenance" ? "Maintenance" : "Available",
        }))
        .sort((a: { name: string }, b: { name: string }) =>
            a.name.localeCompare(b.name, undefined, { numeric: true })
        );

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1 flex flex-col">
                {/* Court Booking Schedule First — Zero-Scroll Mobile Access */}
                <section id="book-a-court" className="bg-[#F7F7F0] px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
                    <div className="mx-auto max-w-6xl">
                        <div className="mb-6 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
                            <div className="max-w-2xl">
                                <div className="mb-2 inline-flex items-center gap-2 text-[10px] font-extrabold tracking-[0.14em] text-[#557744]">
                                    <span className="size-2 rounded-full bg-[#5f9d60]" /> LIVE COURT AVAILABILITY
                                </div>
                                <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#17311F] sm:text-4xl">
                                    Your court is waiting.
                                </h1>
                                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#657066]">
                                    Choose a day and an open hour. We’ll show your price before you confirm, and your court is held as soon as checkout is complete.
                                </p>
                            </div>

                            {/* Live Court Status Pills */}
                            {courts.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {courts.map((court) => {
                                        const isAvailable = court.status === "Available";
                                        const isMaintenance = court.status === "Maintenance";
                                        return (
                                            <div
                                                key={court.id}
                                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold ${
                                                    isAvailable
                                                        ? "bg-white border-[#dce5d2] text-[#17311F] shadow-2xs"
                                                        : isMaintenance
                                                            ? "bg-amber-50 border-amber-200 text-amber-800"
                                                            : "bg-slate-100 border-slate-200 text-slate-500"
                                                }`}
                                            >
                                                <span
                                                    className={`size-2 rounded-full ${
                                                        isAvailable
                                                            ? "bg-emerald-500"
                                                            : isMaintenance
                                                                ? "bg-amber-500"
                                                                : "bg-slate-400"
                                                    }`}
                                                />
                                                <span>{court.name}</span>
                                                <span className="text-slate-500 font-semibold tabular-nums">
                                                    {isMaintenance ? "Maint." : `₱${court.hourly_rate}`}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <DateSelector selectedDate={date} today={today} />

                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                                    {error.startsWith("Something went wrong") || error.length < 200 ? error : "Something went wrong. Please try again."}
                                </div>
                            )}

                            {gridData ? (
                                <BookingGrid
                                    data={gridData}
                                    initialSelectCourt={selectCourt}
                                    initialSelectHour={selectHour}
                                />
                            ) : (
                                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-volt-card">
                                    <p className="font-display text-lg text-[#0B0F14] font-bold">The venue is closed on this date.</p>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Please select another date to view available court times.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Compact How Booking Works */}
                <section className="border-t border-[#e0e4dc] bg-[#fbfbf8] px-4 py-12 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-5xl">
                        <h2 className="mb-6 font-display text-lg font-extrabold tracking-tight text-[#17311F]">
                            New to booking with us?
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            {[
                                { step: "1", title: "Select your slot", body: "Choose one or more 1-hour blocks across our 4 master courts." },
                                { step: "2", title: "Scan & pay", body: "Scan the venue GCash QR code and submit your reference number." },
                                { step: "3", title: "Take the court", body: "Show your confirmation at the front desk — your court is guaranteed." },
                            ].map(({ step, title, body }) => (
                                <div key={step} className="flex items-start gap-3.5 rounded-2xl border border-[#e0e4dc] bg-white p-4">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#edf4e5] font-display text-xs font-extrabold text-[#557744]">
                                        {step}
                                    </div>
                                    <div>
                                        <h3 className="font-display text-sm font-bold text-[#17311F]">{title}</h3>
                                        <p className="mt-1 text-xs leading-relaxed text-[#657066]">{body}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-[#29452F] bg-[#17311F] text-sm text-[#d2ddd0]">
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col items-center sm:items-start gap-2">
                        <span className="font-display font-extrabold text-white text-base">
                            Dink<span className="text-[#c2f05d]">Sync</span>
                        </span>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 text-xs text-slate-400">
                            <span className="flex items-center gap-1.5">
                                <MapPin className="size-3.5 text-slate-500 shrink-0" />
                                J.C. Aquino Ave, Butuan City
                            </span>
                            <span className="hidden sm:inline text-slate-700">·</span>
                            <span className="flex items-center gap-1.5">
                                <Phone className="size-3.5 text-slate-500 shrink-0" />
                                +63 9171234567
                            </span>
                            <span className="hidden sm:inline text-slate-700">·</span>
                            <a href="mailto:play@dinksync.com" className="flex items-center gap-1.5 hover:text-[#c2f05d] transition-colors">
                                <Mail className="size-3.5 text-slate-500 shrink-0" />
                                play@dinksync.com
                            </a>
                        </div>
                        <span className="text-xs text-slate-500 mt-0.5">
                            &copy; {new Date().getFullYear()} DinkSync. All rights reserved.
                        </span>
                    </div>
                    <nav className="flex gap-6 text-xs sm:text-sm font-medium" aria-label="Footer">
                        <Link href="/#faq" className="hover:text-white transition-colors">FAQ</Link>
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
