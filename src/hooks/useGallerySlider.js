import { useRef, useState } from "react";

const SWIPE_DISTANCE = 48;

function useGallerySlider(items, initialIndex = 0) {
    // Shares looping controls and touch gestures between the hero and full-size viewer.
    // Parameters: items (media array), initialIndex (optional starting position).
    // Returns slider state and handlers, e.g. { index: 0, item, next, previous, ... }.

    const [index, setIndex] = useState(initialIndex);
    const start = useRef(null);

    const next = () => {
        // Advances one frame and wraps at the end. No parameters, returns undefined.

        setIndex((index + 1) % items.length);
    };

    const previous = () => {
        // Moves back one frame and wraps at the start. No parameters, returns undefined.

        setIndex((index + items.length - 1) % items.length);
    };

    const handleTouchStart = (event) => {
        // Stores a single finger's starting point. Takes a touch event and returns undefined.

        start.current = event.touches.length === 1 ? event.touches[0] : null;
    };

    const handleTouchEnd = (event) => {
        // Changes slides on a horizontal swipe without consuming vertical page scrolling.
        // Parameters: event (touch end). Returns nothing, e.g. undefined.

        if(items.length < 2 || !start.current) return;

        const touch = event.changedTouches[0];
        const horizontal = touch.clientX - start.current.clientX;
        const vertical = touch.clientY - start.current.clientY;

        start.current = null;

        if(Math.abs(horizontal) < SWIPE_DISTANCE || Math.abs(horizontal) <= Math.abs(vertical)) return;

        if(horizontal < 0) next();
        else previous();
    };

    return {
        index,
        item: items[index],
        next,
        previous,
        handleTouchStart,
        handleTouchEnd
    };
}

export { useGallerySlider };
