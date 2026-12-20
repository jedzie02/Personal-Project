import { Navbar } from "@/components/Navbar";
import LandingHero from "./LandingHero";

export default function LandingLoading() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Navbar />
            <main className="animate-hero-rise flex flex-1 flex-col">
                <LandingHero />
            </main>
        </div>
    );
}
