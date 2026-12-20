import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LandingLoading from "./loading";
import BookLoading from "@/app/book/loading";
import AboutLoading from "@/app/about/loading";
import ConfirmBookingSkeleton from "@/app/confirm-booking/ConfirmBookingSkeleton";
import { BookingGridSkeleton } from "@/components/booking/BookingGridSkeleton";
import fs from "fs";
import path from "path";

vi.mock("@/components/Navbar", () => ({
    Navbar: () => <header data-testid="mock-navbar">Navbar</header>,
}));

type VNode = {
    type?: unknown;
    props?: {
        children?: unknown;
    };
};

const findElement = (node: unknown, targetType: unknown): boolean => {
    if (!node || typeof node !== "object") return false;
    const vnode = node as VNode;
    if (vnode.type === targetType) return true;
    if (vnode.props?.children) {
        const children = Array.isArray(vnode.props.children)
            ? vnode.props.children
            : [vnode.props.children];
        return children.some((c: unknown) => findElement(c, targetType));
    }
    return false;
};

describe("LandingLoading", () => {
    it("renders the static split hero layout without BookingGridSkeleton", () => {
        const tree = LandingLoading();
        expect(tree).toBeDefined();

        const html = renderToStaticMarkup(tree);

        // Must contain 2-column desktop grid
        expect(html).toContain("lg:grid-cols-12");

        expect(html).toContain("Find your people.");
        expect(html).toContain("Then find your court.");
        expect(html).not.toContain("Dink. Rally.");
        expect(html).toContain('href="/book"');
        expect(html).toContain('href="/open-play"');
        expect(html).toContain("Courts &amp; live openings");
        expect(html).toContain("Checking live openings");
        expect(html).not.toContain("₱");
        expect(html).not.toContain("rally-flight");
        expect(html).toContain("grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4");

        // Must use light-first warm ivory background token instead of forced dark bg-slate-950
        expect(html).toContain("flex min-h-screen flex-col bg-background text-foreground");
        expect(html).not.toContain("flex-col bg-slate-950");

        // Landing page MUST NOT contain BookingGridSkeleton
        expect(findElement(tree, BookingGridSkeleton)).toBe(false);
    });
});

describe("BookLoading", () => {
    it("renders the booking grid skeleton for /book", () => {
        const tree = BookLoading();
        expect(tree).toBeDefined();

        // /book loading MUST contain BookingGridSkeleton
        expect(findElement(tree, BookingGridSkeleton)).toBe(true);
    });

    it("renders skeletons without malformed trailing-slash opacity classes and preserves Paddle Hub tenant copy", () => {
        const aboutHtml = renderToStaticMarkup(AboutLoading());
        const confirmHtml = renderToStaticMarkup(<ConfirmBookingSkeleton />);

        expect(aboutHtml).not.toContain("bg-slate-200/ ");
        expect(aboutHtml).not.toContain("bg-slate-50/ ");
        expect(aboutHtml).toContain("bg-slate-200/60");
        expect(aboutHtml).toContain("bg-slate-50/60");
        expect(aboutHtml).not.toContain("from-slate-900 to-slate-950");
        expect(confirmHtml).not.toContain("bg-slate-50/ ");
        expect(confirmHtml).not.toContain("bg-slate-200/ ");

        const paddleHubLanding = fs.readFileSync(
            path.resolve(process.cwd(), "apps/paddle-hub/src/app/(public)/page.tsx"),
            "utf8"
        );
        expect(paddleHubLanding).toContain("Paddle Hub");
        expect(paddleHubLanding).toContain("bg-background text-foreground");
    });
});
