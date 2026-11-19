"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleDotDashed,
  LogOut,
  Calendar,
  MapPin,
  Clock,
  Phone,
  Mail,
  User,
  ChevronRight,
  Loader2,
  XCircle,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DinkSyncLogoMark, DinkSyncWordmark } from "@/components/DinkSyncLogo";

import { supabase } from "@/lib/supabase";
import { cancelOwnBookingClientAction, updateOwnPhoneClientAction } from "@/app/bookings/actions";

interface BookingReservation {
  id: string;
  court: string;
  date: string;
  time: string;
  status: "Confirmed" | "Pending" | "Cancelled";
}

interface UserProfile {
  isLoggedIn: boolean;
  userId: string | null;
  fullName: string;
  email: string;
  phoneNumber: string;
}

const INITIAL_PROFILE: UserProfile = {
  isLoggedIn: false,
  userId: null,
  fullName: "",
  email: "",
  phoneNumber: "",
};

/**
 * Formats a phone number with the Philippines country code format (+63 9XX XXX XXXX).
 */
function formatPHPhoneNumber(phone: string): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (!digits) return phone;
  if (digits.startsWith("639") && digits.length >= 12) {
    const num = digits.slice(2);
    return `+63 ${num.slice(0, 3)} ${num.slice(3, 6)} ${num.slice(6, 10)}`;
  }
  if (digits.startsWith("09") && digits.length >= 11) {
    const num = digits.slice(1);
    return `+63 ${num.slice(0, 3)} ${num.slice(3, 6)} ${num.slice(6, 10)}`;
  }
  if (digits.startsWith("9") && digits.length >= 10) {
    return `+63 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
  }
  return phone;
}

export function Navbar() {
  // Batched auth profile state eliminates multi-render waterfalls on mount
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);

  // Booking Reservations History: lazy-loaded on dropdown interaction
  const [bookings, setBookings] = useState<BookingReservation[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);

  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phoneInput.replace(/\D/g, "");
    if (cleaned.length !== 11) {
      alert("Phone number must be exactly 11 digits (e.g., 09171234567).");
      return;
    }
    setSavingPhone(true);
    try {
      const res = await updateOwnPhoneClientAction(cleaned);
      if (res.success) {
        const formatted = cleaned ? formatPHPhoneNumber(cleaned) : "";
        localStorage.setItem("userPhone", cleaned);
        setProfile((prev) => ({ ...prev, phoneNumber: formatted }));
        await supabase.auth.updateUser({ data: { phone: cleaned } }).catch(() => {});
        setIsEditingPhone(false);
      } else {
        alert(res.error || "Could not update phone number");
      }
    } catch (err: any) {
      alert(err?.message || "Failed to save phone number");
    } finally {
      setSavingPhone(false);
    }
  };

  // Lazy fetch user reservations on demand (only when dropdown is hovered or opened)
  const fetchUserBookings = useCallback(async (userId: string) => {
    if (bookingsLoaded || loadingBookings) return;
    setLoadingBookings(true);
    try {
      const { data: userBookings } = await supabase
        .from("bookings")
        .select("id, booking_date, start_time, end_time, status, courts ( name )")
        .eq("customer_id", userId)
        .order("booking_date", { ascending: true })
        .limit(4);

      if (userBookings && userBookings.length > 0) {
        setBookings(
          (userBookings as unknown as Array<{
            id: string;
            booking_date: string;
            start_time: string;
            status: string;
            courts: { name: string } | { name: string }[] | null;
          }>).map((b) => {
            const courtObj = Array.isArray(b.courts) ? b.courts[0] : b.courts;
            return {
              id: b.id,
              court: courtObj?.name ?? "Court",
              date: b.booking_date,
              time: b.start_time,
              status: b.status === "confirmed" ? ("Confirmed" as const) : b.status === "cancelled" ? ("Cancelled" as const) : ("Pending" as const),
            };
          })
        );
      } else {
        setBookings([]);
      }
      setBookingsLoaded(true);
    } catch (bErr) {
      console.warn("Could not fetch user bookings:", bErr);
    } finally {
      setLoadingBookings(false);
    }
  }, [bookingsLoaded, loadingBookings]);

  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm("Are you sure you want to cancel this booking? If you change your mind, you can re-book any open court.");
    if (!confirmed) return;

    setCancellingBookingId(bookingId);
    try {
      const res = await cancelOwnBookingClientAction(bookingId, "Customer changed mind");
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: "Cancelled" as const } : b))
        );
      } else {
        alert(res.error || "Unable to cancel reservation");
      }
    } catch (err: any) {
      alert(err?.message || "Failed to cancel reservation");
    } finally {
      setCancellingBookingId(null);
    }
  };

  // Check persisted authentication state on mount in a single batched pass
  useEffect(() => {
    const checkAuth = async () => {
      const storedAuth =
        localStorage.getItem("isLoggedIn") === "true" ||
        document.cookie.includes("isLoggedIn=true");

      const storedEmail = localStorage.getItem("userEmail") || "";
      const storedName = localStorage.getItem("userName") || "";
      const storedPhone = localStorage.getItem("userPhone") || "";

      if (storedAuth) {
        setProfile((prev) => ({
          ...prev,
          isLoggedIn: true,
          email: storedEmail || prev.email,
          fullName: storedName || prev.fullName,
          phoneNumber: storedPhone ? formatPHPhoneNumber(storedPhone) : prev.phoneNumber,
        }));
      }

      try {
        const { data } = await supabase.auth.getSession();
        const user = data?.session?.user;
        if (user) {
          let name = user.user_metadata?.full_name || user.user_metadata?.name || "";
          let phone = user.user_metadata?.phone || user.phone || "";

          // Fallback: If missing from user_metadata, query profiles table
          if (!name || !phone) {
            try {
              const { data: dbProfile } = await supabase
                .from("profiles")
                .select("full_name, phone")
                .eq("id", user.id)
                .maybeSingle();

              if (dbProfile?.full_name && !name) {
                name = dbProfile.full_name;
              }
              if (dbProfile?.phone && !phone) {
                phone = dbProfile.phone;
              }
            } catch (pErr) {
              console.warn("Could not fetch user profile:", pErr);
            }
          }

          setProfile({
            isLoggedIn: true,
            userId: user.id,
            email: user.email || storedEmail || "",
            fullName: name || storedName || user.email?.split("@")[0] || "Guest",
            phoneNumber: phone ? formatPHPhoneNumber(phone) : storedPhone ? formatPHPhoneNumber(storedPhone) : "",
          });
          return;
        }
      } catch {
        // Ignore session read error
      }

      if (!storedAuth) {
        setProfile(INITIAL_PROFILE);
      }
    };

    checkAuth();
    window.addEventListener("storage", checkAuth);

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user;
      if (user) {
        let name = user.user_metadata?.full_name || user.user_metadata?.name || "";
        let phone = user.user_metadata?.phone || user.phone || "";
        if (!name || !phone) {
          const { data: dbProfile } = await supabase
            .from("profiles")
            .select("full_name, phone")
            .eq("id", user.id)
            .maybeSingle();
          if (dbProfile?.full_name && !name) name = dbProfile.full_name;
          if (dbProfile?.phone && !phone) phone = dbProfile.phone;
        }
        setProfile({
          isLoggedIn: true,
          userId: user.id,
          email: user.email || "",
          fullName: name || user.email?.split("@")[0] || "Guest",
          phoneNumber: phone ? formatPHPhoneNumber(phone) : "",
        });
      } else {
        setProfile(INITIAL_PROFILE);
        setBookings([]);
        setBookingsLoaded(false);
      }
    });

    return () => {
      window.removeEventListener("storage", checkAuth);
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore sign out error
    }

    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userPhone");
    document.cookie = "isLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setProfile(INITIAL_PROFILE);
    setBookings([]);
    setBookingsLoaded(false);
  };

  // Derive circular initials (memoized)
  const initials = useMemo(() => {
    return (
      (profile.fullName || "Guest")
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "G"
    );
  }, [profile.fullName]);

  type NavKey = "home" | "open-play" | "book" | "about" | "";
  const pathname = usePathname();
  const [activeNav, setActiveNav] = useState<NavKey>("home");

  useEffect(() => {
    if (pathname === "/book" || pathname?.startsWith("/book")) {
      setActiveNav("book");
      return;
    }
    if (pathname === "/open-play" || pathname?.startsWith("/open-play")) {
      setActiveNav("open-play");
      return;
    }
    if (pathname === "/about") {
      setActiveNav("about");
      return;
    }
    if (pathname !== "/") {
      setActiveNav("");
      return;
    }

    const handleScroll = () => {
      if (window.scrollY < 150) {
        setActiveNav("home");
        return;
      }
      const aboutEl = document.getElementById("about");
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      if (
        (aboutEl && aboutEl.getBoundingClientRect().top <= 250) ||
        docHeight - scrollBottom < 80
      ) {
        setActiveNav("about");
      } else {
        setActiveNav("home");
      }
    };

    if (typeof window !== "undefined") {
      if (window.location.hash === "#about") {
        setActiveNav("about");
      } else {
        handleScroll();
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setActiveNav("home");
    if (pathname === "/" || pathname === "") {
      e.preventDefault();
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.history.pushState(null, "", "/");
      }
    }
  };

  const handleHashNav = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (hash === "open-play" || hash === "about") {
      setActiveNav(hash);
    }
    if (typeof window !== "undefined" && (pathname === "/" || pathname === "")) {
      const el = document.getElementById(hash);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.pushState(null, "", `/#${hash}`);
      }
    }
  };

  const getDesktopNavLinkClass = (key: NavKey) => {
    const isActive = activeNav === key;
    return `text-xs px-4 py-1.5 rounded-full transition-all ${
      isActive
        ? "font-semibold text-slate-900 dark:text-white bg-white dark:bg-slate-800 shadow-2xs"
        : "font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60"
    }`;
  };

  const getMobileNavLinkClass = (key: NavKey) => {
    const isActive = activeNav === key;
    return `w-full text-xs py-2 px-3 rounded-xl cursor-pointer transition-colors ${
      isActive
        ? "font-semibold text-blue-700 dark:text-white bg-blue-50 dark:bg-slate-800"
        : "font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
    }`;
  };

  return (
    <header className="flex items-center w-full px-4 sm:px-6 py-3 bg-[#FAF8F5]/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-50">
      {/* Left: Brand */}
      <div className="flex-1 flex justify-start">
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white group">
          <DinkSyncLogoMark
            className="size-9 rounded-xl group-hover:scale-105 transition-transform"
            svgClassName="size-6"
          />
          <DinkSyncWordmark />
        </Link>
      </div>

      {/* Center: Navigation Links */}
      <nav className="hidden sm:flex items-center gap-1 bg-slate-100/90 dark:bg-slate-900/80 p-1 rounded-full border border-slate-200/80 dark:border-slate-800/80" aria-label="Primary navigation">
        <Link
          href="/"
          onClick={handleHomeClick}
          className={getDesktopNavLinkClass("home")}
          aria-label="Home"
          aria-current={activeNav === "home" ? "page" : undefined}
        >
          Home
        </Link>
        <Link
          href="/open-play"
          onClick={() => setActiveNav("open-play")}
          className={getDesktopNavLinkClass("open-play")}
          aria-label="Open Play"
          aria-current={activeNav === "open-play" ? "page" : undefined}
        >
          Open Play
        </Link>
        <Link
          href="/book"
          onClick={() => setActiveNav("book")}
          className={getDesktopNavLinkClass("book")}
          aria-label="Book a Court"
          aria-current={activeNav === "book" ? "page" : undefined}
        >
          Book Court
        </Link>
        <Link
          href="/#about"
          onClick={(e) => handleHashNav(e, "about")}
          className={getDesktopNavLinkClass("about")}
          aria-label="About Pickleball"
          aria-current={activeNav === "about" ? "page" : undefined}
        >
          About
        </Link>
      </nav>

      {/* Right: Mobile Menu + Profile Avatar or Sign In button */}
      <div className="flex-1 flex items-center justify-end gap-1.5 sm:gap-2.5">

        {/* Mobile Navigation Menu */}
        <div className="sm:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Navigation menu"
              className="inline-flex items-center justify-center size-9 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Menu className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-48 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-1.5"
            >
              <DropdownMenuItem className="p-0">
                <Link
                  href="/"
                  onClick={handleHomeClick}
                  className={getMobileNavLinkClass("home")}
                >
                  Home
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-0">
                <Link
                  href="/open-play"
                  onClick={() => setActiveNav("open-play")}
                  className={getMobileNavLinkClass("open-play")}
                >
                  Open Play
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-0">
                <Link
                  href="/book"
                  onClick={() => setActiveNav("book")}
                  className={getMobileNavLinkClass("book")}
                >
                  Book a Court
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-0">
                <Link
                  href="/#about"
                  onClick={(e) => handleHashNav(e, "about")}
                  className={getMobileNavLinkClass("about")}
                >
                  About Pickleball
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem className="p-0">
                <Link
                  href="/#faq"
                  onClick={(e) => handleHashNav(e, "faq")}
                  className="w-full text-xs font-medium py-2 px-3 rounded-xl text-slate-500 cursor-pointer"
                >
                  FAQ
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-0">
                <Link href="/privacy" className="w-full text-xs font-medium py-2 px-3 rounded-xl text-slate-500 cursor-pointer">
                  Privacy Policy
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-0">
                <Link href="/terms" className="w-full text-xs font-medium py-2 px-3 rounded-xl text-slate-500 cursor-pointer">
                  Terms of Use
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {profile.isLoggedIn ? (
          <DropdownMenu
            onOpenChange={(open) => {
              if (open && profile.userId && !bookingsLoaded) {
                fetchUserBookings(profile.userId);
              }
            }}
          >
            <DropdownMenuTrigger
              aria-label="Open profile menu"
              onMouseEnter={() => {
                if (profile.userId && !bookingsLoaded) {
                  fetchUserBookings(profile.userId);
                }
              }}
              className="outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 rounded-full cursor-pointer transition-transform hover:scale-105"
            >
              <Avatar className="size-9 sm:size-10 border-2 border-blue-600/20 hover:border-blue-600 transition-colors shadow-xs">
                <AvatarFallback className="bg-blue-600 text-white font-bold text-xs sm:text-sm tracking-wide">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-80 max-w-[calc(100vw-2rem)] p-0 rounded-2xl border border-gray-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden divide-y divide-gray-100 dark:divide-slate-800"
            >
              {/* 1. User Details Header */}
              <div className="p-4 bg-slate-50/70 dark:bg-slate-950/50">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-sm shadow-2xs">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
                      {profile.fullName || "Guest"}
                    </p>
                    {profile.email && (
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate mt-0.5 flex items-center gap-1">
                        <Mail className="size-3 text-gray-400 shrink-0" />
                        <span className="truncate">{profile.email}</span>
                      </p>
                    )}
                    {profile.phoneNumber && (
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1">
                        <Phone className="size-3 text-blue-500 shrink-0" />
                        <span>{profile.phoneNumber}</span>
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const rawDigits = (profile.phoneNumber || "").replace(/\D/g, "");
                        const elevenDigits =
                          rawDigits.startsWith("639") && rawDigits.length === 12
                            ? `0${rawDigits.slice(2)}`
                            : rawDigits.slice(0, 11);
                        setPhoneInput(elevenDigits);
                        setIsEditingPhone((prev) => !prev);
                      }}
                      className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      {isEditingPhone
                        ? "Cancel"
                        : profile.phoneNumber
                        ? "Edit Phone / GCash #"
                        : "+ Add Phone / GCash #"}
                    </button>
                    {isEditingPhone && (
                      <form
                        onSubmit={handleSavePhone}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="mt-2 flex items-center gap-1.5"
                      >
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={11}
                          pattern="\d{11}"
                          value={phoneInput}
                          onChange={(e) =>
                            setPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 11))
                          }
                          placeholder="09XXXXXXXXX (11 digits)"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={savingPhone || phoneInput.length !== 11}
                          className="h-7 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          {savingPhone ? "..." : "Save"}
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Booking History ("My Bookings") */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Link
                    href="/bookings"
                    className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 transition-colors group"
                  >
                    <Calendar className="size-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
                    <span>My Bookings</span>
                    <ChevronRight className="size-3 text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </Link>
                  <span className="text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-900/60">
                    {bookings.length} upcoming
                  </span>
                </div>

                <div className="space-y-2">
                  {loadingBookings && !bookingsLoaded ? (
                    <div className="py-4 text-center rounded-xl bg-gray-50/60 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                      <Loader2 className="size-3.5 animate-spin text-blue-600" />
                      <span>Loading reservations...</span>
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="py-3 px-2 text-center rounded-xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-800">
                      <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">No active bookings yet.</p>
                      <Link href="/book" className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-1 inline-block font-semibold">
                        Reserve a court →
                      </Link>
                    </div>
                  ) : (
                    bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="p-2.5 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/80 dark:bg-slate-800/60 hover:bg-gray-100/70 dark:hover:bg-slate-800 transition-colors flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1">
                              <MapPin className="size-3 text-blue-500" />
                              {booking.court}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                              <Clock className="size-3 text-gray-400" />
                              <span>{booking.date} · {booking.time}</span>
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                              booking.status === "Confirmed"
                                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60"
                                : booking.status === "Cancelled"
                                ? "bg-slate-100 dark:bg-slate-850 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                                : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </div>

                        {booking.status !== "Cancelled" && (
                          <div className="flex items-center justify-between pt-1.5 border-t border-gray-200/60 dark:border-slate-700/60 text-[11px]">
                            <span className="text-gray-400 dark:text-slate-500">Changed your mind?</span>
                            <button
                              type="button"
                              disabled={cancellingBookingId === booking.id}
                              onClick={() => handleCancelBooking(booking.id)}
                              className="text-red-600 dark:text-red-400 hover:text-red-700 hover:underline font-semibold cursor-pointer flex items-center gap-1 disabled:opacity-50"
                            >
                              {cancellingBookingId === booking.id ? (
                                <>
                                  <Loader2 className="size-3 animate-spin" /> Cancelling…
                                </>
                              ) : (
                                <>
                                  <XCircle className="size-3" /> Cancel
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* 3. Prominent Logout Action */}
              <div className="p-2.5 bg-gray-50/50 dark:bg-slate-950/50">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-white hover:bg-red-600 dark:hover:bg-red-600 rounded-xl transition-all duration-200 cursor-pointer shadow-2xs group"
                >
                  <LogOut className="size-3.5 group-hover:-translate-x-0.5 transition-transform" />
                  <span>Log out</span>
                </button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 rounded-full">
                Sign in
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700 rounded-full px-4 text-xs font-semibold shadow-xs hover:shadow-sm transition-all cursor-pointer">
                Sign up
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
