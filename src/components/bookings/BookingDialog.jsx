import { useRef, useState, useLayoutEffect } from "react";

import CartDrawer from "../cart/CartDrawer";
import CourseBookingPanel from "./CourseBookingPanel";

import "./BookingDialog.css";

function BookingDialog({ requestedPanel, onClose, onSave, storageAvailable }) {
    const dialogReference = useRef(null);
    const [panel, setPanel] = useState(requestedPanel);
    const closing = panel !== requestedPanel;
    const isCart = panel === "cart";

    useLayoutEffect(() => {
        // Keeps the active panel mounted until its slide finishes. No parameters.
        // Returns a cleanup that cancels a stale switch, or undefined when there is no transition.

        if(!closing) return;
        if(!panel) {
            setPanel(requestedPanel);
            return;
        }

        const transitions = dialogReference.current.getAnimations();
        const completions = [];
        let cancelled = false;

        for(const transition of transitions) completions.push(transition.finished);

        Promise.allSettled(completions).then(() => {
            // Unmounts after the last transition ends or is cancelled. No parameters, returns undefined.

            if(!cancelled) setPanel(null);
        });

        return () => {
            // Ignores completion if the panel was reopened. No parameters, returns undefined.

            cancelled = true;
        };
    }, [panel, requestedPanel, closing]);

    useLayoutEffect(() => {
        // Traps focus and locks scrolling for the entire visible lifetime of either panel.
        // No parameters. Returns a cleanup function, e.g. a callback restoring focus and overflow.

        if(!panel) return;

        const dialog = dialogReference.current;
        const previousOverflow = document.documentElement.style.overflow;

        document.documentElement.style.overflow = "hidden";
        dialog.showModal();

        return () => {
            // Releases the modal after the exit transition. No parameters, returns undefined.

            dialog.close();
            document.documentElement.style.overflow = previousOverflow;
        };
    }, [panel]);

    const handleCancel = (event) => {
        // Intercepts native dismissal so the dialog stays open for the exit transition.
        // Parameters: event (cancel or keyboard event). Returns nothing, e.g. undefined.

        event.preventDefault();

        if(!closing) onClose();
    };

    const handleKeyDown = (event) => {
        // Handles Escape before native cancellation, letting address suggestions dismiss first.
        // Parameters: event (keyboard event). Returns nothing, e.g. undefined.

        if(event.key === "Escape" && !event.defaultPrevented) handleCancel(event);
    };

    const handleBackdropClick = (event) => {
        // Dismisses only a direct backdrop click. Takes a click event and returns undefined.

        if(!closing && event.target === event.currentTarget) onClose();
    };

    if(!panel) return null;

    return (
        <dialog
            ref={dialogReference}
            aria-label={isCart ? "Training cart" : undefined}
            aria-labelledby={isCart ? undefined : "course-panel-title"}
            onCancel={handleCancel}
            onKeyDown={handleKeyDown}
            onClick={handleBackdropClick}
            data-closing={closing}
            data-lenis-prevent=""
            className={`booking-dialog bg-white text-neutral-900 shadow-2xl ${isCart ? "booking-drawer" : "course-booking-panel"}`}
        >
            <div
                inert={closing}
                className="h-full"
            >
                {isCart ? (
                    <CartDrawer
                        storageAvailable={storageAvailable}
                        onClose={onClose}
                    />
                ) : (
                    <CourseBookingPanel
                        course={panel.course}
                        item={panel.item}
                        onSave={onSave}
                        onClose={onClose}
                    />
                )}
            </div>
        </dialog>
    );
}

export default BookingDialog;
