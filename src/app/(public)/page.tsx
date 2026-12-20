import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MapPin, Mail, Phone, Zap, Users, Trophy, CalendarCheck, ChevronDown } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import LandingHero from "./LandingHero";
import { getBookingGridForDate } from "@/lib/services/booking-grid.service";
import { getManilaNow } from "@/lib/utils/date";
import { extractQuickSlotsSummary } from "@/lib/utils/quick-slots";

export const revalidate = 10;

function addOneDayISO(isoDate: string): string {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + 1));
    return dt.toISOString().slice(0, 10);
}

export default async function LandingPage() {
    const today = getManilaNow().todayISO;
    let quickSummary = extractQuickSlotsSummary(null);
    let floorCourts: Array<{ id: string; name: string; hourly_rate: number; status?: string }> = [];

    try {
        const grid = await getBookingGridForDate(today);
        if (grid?.courts) {
            floorCourts = grid.courts.map((c) => ({
                id: c.id,
                name: c.name,
                hourly_rate: c.hourly_rate != null ? Number(c.hourly_rate) : 400,
                status: c.status,
            }));
        }
        quickSummary = extractQuickSlotsSummary(grid);

        if (quickSummary.totalOpenSlots === 0) {
            const tomorrowISO = addOneDayISO(today);
            const tomorrowGrid = await getBookingGridForDate(tomorrowISO);
            const tomorrowSummary = extractQuickSlotsSummary(tomorrowGrid);
            if (tomorrowSummary.totalOpenSlots > 0) {
                quickSummary = tomorrowSummary;
            }
        }
    } catch (err) {
        console.error("Failed to load schedule for landing page:", err);
    }

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1 flex flex-col">
                <LandingHero schedule={{ today, courts: floorCourts, summary: quickSummary }} />

                {/* Venue Highlights Section */}
                <section
                    id="about"
                    className="scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 bg-white border-t border-slate-200/90"
                    aria-labelledby="about-heading"
                >
                    <div className="max-w-5xl mx-auto">
                        <div className="max-w-2xl mb-12">
                            <h2
                                id="about-heading"
                                className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl text-[#17311F] text-balance"
                            >
                                Built for players who just want to play
                            </h2>
                            <p className="mt-3 text-base text-slate-600 leading-relaxed">
                                High-traction tournament surfaces, live court availability, and instant confirmation from phone to front desk.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 rounded-3xl border border-slate-200 bg-[#F7F7F0] overflow-hidden divide-y md:divide-y-0 divide-slate-200">
                            {[
                                {
                                    icon: <Zap className="size-5 text-[#C2F05D]" />,
                                    title: "Book in under 30 seconds",
                                    body: "Skip group-chat back-and-forth. Tap an open hour, pay with GCash, and your court is locked immediately.",
                                    tag: "Live Engine",
                                },
                                {
                                    icon: <Users className="size-5 text-[#C2F05D]" />,
                                    title: "Drop-in Open Play queues",
                                    body: "Play doubles or rotate into evening sessions. See live headcount and per-player ₱ rates before you head to the court.",
                                    tag: "Open Play",
                                },
                                {
                                    icon: <Trophy className="size-5 text-[#C2F05D]" />,
                                    title: "Tournament-spec floor",
                                    body: "Four master courts with regulation nets, cushioned grip surfaces, and floodlights built for evening rallies.",
                                    tag: "4 Courts",
                                },
                                {
                                    icon: <CalendarCheck className="size-5 text-[#C2F05D]" />,
                                    title: "Zero double-bookings",
                                    body: "Online bookings, Open Play, and front-desk walk-ins run on one live schedule so your court is always waiting.",
                                    tag: "Real-Time",
                                },
                            ].map(({ icon, title, body, tag }, idx) => (
                                <div
                                    key={title}
                                    className={`p-7 sm:p-9 flex flex-col justify-between gap-5 bg-white hover:bg-[#F7F7F0]/80 transition-colors ${
                                        idx % 2 === 0 ? "md:border-r border-slate-200" : ""
                                    } ${idx < 2 ? "md:border-b border-slate-200" : ""}`}
                                >
                                    <div className="space-y-3.5">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center justify-center size-10 rounded-xl bg-[#17311F]">
                                                {icon}
                                            </div>
                                            <span className="text-xs font-bold tracking-wider uppercase text-slate-400">
                                                {tag}
                                            </span>
                                        </div>
                                        <h3 className="font-display font-extrabold text-[#17311F] text-lg tracking-tight">
                                            {title}
                                        </h3>
                                        <p className="text-sm text-slate-600 leading-relaxed">
                                            {body}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section id="faq" className="scroll-mt-16 py-20 px-4 sm:px-6 lg:px-8 bg-[#F7F7F0] border-t border-slate-200/90">
                    <div className="mx-auto max-w-2xl">
                        <div className="text-center mb-10">
                            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl text-[#17311F]">
                                Frequently Asked Questions
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                Everything you need to know before stepping on court.
                            </p>
                        </div>
                        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6 shadow-volt-card">
                            {[
                                {
                                    q: "How do I book a court?",
                                    a: "Pick a date, tap any available time slot on the court schedule, review your total in ₱, and pay via GCash QR. Your reservation is locked immediately.",
                                },
                                {
                                    q: "What payment methods do you accept?",
                                    a: "We accept GCash QR online as well as cash or GCash for walk-ins at the front counter.",
                                },
                                {
                                    q: "Can I book multiple courts or hours at once?",
                                    a: "Yes — tap multiple slots across courts or consecutive hours to add them to your cart and check out in one go.",
                                },
                                {
                                    q: "How many players fit on one court?",
                                    a: "A standard pickleball court fits 4 players for doubles, or 2 for singles. You're welcome to rotate players during your reserved hour.",
                                },
                                {
                                    q: "Do I need to bring my own equipment?",
                                    a: "Bring your own paddle and balls, or check with the venue front desk on arrival for rental availability.",
                                },
                                {
                                    q: "What are the venue operating hours?",
                                    a: "DinkSync courts operate daily from 9:00 AM to 11:00 PM. The booking grid always reflects live open hours and holiday adjustments.",
                                },
                                {
                                    q: "Can I cancel or reschedule my booking?",
                                    a: "You can manage upcoming bookings from your profile menu or reach out directly via the contact details below.",
                                },
                            ].map(({ q, a }) => (
                                <details key={q} className="group py-4 cursor-pointer list-none">
                                    <summary className="flex items-center justify-between gap-4 font-bold text-[#17311F] text-sm sm:text-base select-none list-none marker:hidden">
                                        {q}
                                        <span className="shrink-0 size-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 bg-[#F7F7F0] group-hover:border-[#17311F] group-hover:text-[#17311F] transition-colors">
                                            <ChevronDown className="size-3.5 group-open:rotate-180 transition-transform duration-200" />
                                        </span>
                                    </summary>
                                    <p className="mt-3 text-sm text-slate-600 leading-relaxed pr-8">
                                        {a}
                                    </p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Closing CTA — Carbon & Volt */}
                <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#17311F] text-white">
                    <div className="max-w-3xl mx-auto text-center space-y-5">
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                            Ready to take the court?
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base max-w-md mx-auto">
                            Check live court availability across all 4 master courts and lock in your hour.
                        </p>
                        <div className="pt-1">
                            <Link href="/book">
                                <Button className="text-sm sm:text-base font-extrabold px-8 py-6 rounded-full bg-[#C2F05D] text-[#17311F] hover:bg-[#d0f47c] transition-all duration-200 cursor-pointer">
                                    Book a Court Now
                                </Button>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-white/10 bg-[#17311F] text-sm text-slate-400">
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col items-center sm:items-start gap-2">
                        <span className="font-display font-extrabold text-white text-base">
                            Dink<span className="text-[#C2F05D]">Sync</span>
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
                            <a href="mailto:play@dinksync.com" className="flex items-center gap-1.5 hover:text-[#C2F05D] transition-colors">
                                <Mail className="size-3.5 text-slate-500 shrink-0" />
                                play@dinksync.com
                            </a>
                        </div>
                        <span className="text-xs text-slate-500 mt-0.5">
                            &copy; {new Date().getFullYear()} DinkSync. All rights reserved.
                        </span>
                    </div>
                    <nav className="flex gap-6 text-xs sm:text-sm font-medium" aria-label="Footer">
                        <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
