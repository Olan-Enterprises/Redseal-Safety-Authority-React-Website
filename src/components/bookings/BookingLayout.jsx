import Lenis from "lenis";
import { useEffect, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Footer from "../Footer";
import TopNavigation from "../TopNavigation";

import "./BookingLayout.css";

function BookingLayout() {
    const { pathname } = useLocation();

    useLayoutEffect(() => {
        // Starts each checkout step at the top and honours reduced-motion preferences.
        // Parameters: None. Returns a cleanup callback, for example one that destroys Lenis.

        window.scrollTo(0, 0);

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let lenis;

        const updateScrolling = () => {
            // Switches between native scrolling and Lenis.
            // Parameters: None. Returns nothing, for example undefined.

            lenis?.destroy();

            if(motion.matches) return;

            lenis = new Lenis({
                autoRaf: true,
                anchors: true
            });
        };

        updateScrolling();
        motion.addEventListener("change", updateScrolling);

        return () => {
            // Releases the scrolling engine on navigation. No parameters, returns undefined.

            motion.removeEventListener("change", updateScrolling);
            lenis?.destroy();
        };
    }, [pathname]);

    useEffect(() => {
        // Reveals each section once as it approaches the viewport.
        // Parameters: None. Returns observer cleanup or undefined when animation is disabled.

        if(!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const observer = new IntersectionObserver(entries => {
            // Marks visible sections ready. Takes observer entries and returns undefined.

            for(const entry of entries) {
                if(!entry.isIntersecting) continue;

                entry.target.dataset.bookingReveal = "visible";
                observer.unobserve(entry.target);
            }
        }, {
            rootMargin: "0px 0px 60px"
        });

        for(const section of document.querySelectorAll("[data-booking-reveal]")) {
            section.dataset.bookingReveal = "pending";
            observer.observe(section);
        }

        return () => observer.disconnect();
    }, [pathname]);

    return (
        <>
            <TopNavigation />
            <main className="home-surface min-h-screen bg-neutral-50">
                <Outlet />
            </main>
            <Footer />
        </>
    );
}

export default BookingLayout;
