import { useEffect, useState } from "react";

function useGalleryVisibility(reference) {
    // Tracks whether a gallery element is visible in the active tab.
    // Parameters: reference (React element reference). Returns a boolean, e.g. true while on screen.

    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Watches the element and tab. No parameters, returns a listener and observer cleanup callback.

        let inViewport = true;

        const updateVisibility = () => {
            // Applies both visibility checks. No parameters, returns undefined.

            setVisible(inViewport && !document.hidden);
        };

        const handleIntersection = ([entry]) => {
            // Reads the observed element's intersection. Takes one entry list and returns undefined.

            inViewport = entry.isIntersecting;
            updateVisibility();
        };

        const observer = window.IntersectionObserver ? new IntersectionObserver(handleIntersection) : null;

        if(observer) observer.observe(reference.current);
        else updateVisibility();

        document.addEventListener("visibilitychange", updateVisibility);

        return () => {
            // Stops observation when the element unmounts. No parameters, returns undefined.

            observer?.disconnect();
            document.removeEventListener("visibilitychange", updateVisibility);
        };
    }, [reference]);

    return visible;
}

export { useGalleryVisibility };
