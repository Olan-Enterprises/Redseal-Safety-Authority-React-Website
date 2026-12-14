import { useRef, useLayoutEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

import { useGallerySlider } from "../../hooks/useGallerySlider";

function GalleryViewer({ selection, onClose }) {
    const { items, index, time } = selection;
    const dialogReference = useRef(null);
    const initialTime = useRef(time);
    const slider = useGallerySlider(items, index);
    const { item } = slider;

    useLayoutEffect(() => {
        // Opens the native modal and keeps the page behind it still. No parameters.
        // Returns cleanup, e.g. a function restoring focus and the original scroll setting.

        const dialog = dialogReference.current;
        const overflow = document.documentElement.style.overflow;

        document.documentElement.style.overflow = "hidden";
        dialog.showModal();

        return () => {
            // Releases the focus trap even if the route changes. No parameters, returns undefined.

            dialog.close();
            document.documentElement.style.overflow = overflow;
        };
    }, []);

    const handleKeyDown = (event) => {
        // Steps through photos with the keyboard, preserving native video seeking.
        // Parameters: event (keyboard event). Returns nothing, e.g. undefined.

        if(event.target.tagName === "VIDEO" || event.defaultPrevented) return;
        if(event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

        event.preventDefault();

        if(event.key === "ArrowLeft") slider.previous();
        else slider.next();
    };

    const handleBackdrop = (event) => {
        // Dismisses the viewer on a direct backdrop click. Takes a click event and returns undefined.

        if(event.target === event.currentTarget) onClose();
    };

    const resumeVideo = (event) => {
        // Preserves the preview position on the first expanded video. Takes a media event, returns undefined.

        if(initialTime.current && slider.index === index) event.currentTarget.currentTime = initialTime.current;

        initialTime.current = 0;
    };

    return (
        <dialog
            ref={dialogReference}
            aria-labelledby="gallery-viewer-title"
            data-lenis-prevent=""
            onKeyDown={handleKeyDown}
            onClick={handleBackdrop}
            onCancel={onClose}
            className="gallery-viewer m-auto w-[calc(100%-1.5rem)] max-w-6xl overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-neutral-950 text-white shadow-2xl backdrop:bg-black/85 backdrop:backdrop-blur-sm"
        >
            <div>
                <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-neutral-300">
                            {item.collection}{item.isIllustrative && " · Illustrative image"}
                        </p>
                        <h2
                            id="gallery-viewer-title"
                            aria-live="polite"
                            className="mt-0.5 text-base font-semibold tracking-tight sm:text-xl"
                        >
                            {item.title}
                        </h2>
                    </div>
                    <button
                        type="button"
                        title="Close gallery viewer"
                        onClick={onClose}
                        className="gallery-control"
                    >
                        <X className="size-5" />
                    </button>
                </header>
                <div className="gallery-viewer-media overflow-hidden bg-black">
                    {item.isVideo ? (
                        <video
                            key={item.id}
                            src={item.source}
                            aria-label={item.altText}
                            onLoadedMetadata={resumeVideo}
                            autoPlay
                            muted
                            loop
                            playsInline
                            controls
                            className="w-full object-contain"
                        />
                    ) : (
                        <img
                            key={item.id}
                            src={item.source}
                            alt={item.altText}
                            onTouchStart={slider.handleTouchStart}
                            onTouchEnd={slider.handleTouchEnd}
                            className="gallery-viewer-photo w-full object-contain"
                        />
                    )}
                </div>
                {items.length > 1 && (
                    <div className="flex items-center justify-center gap-6 px-4 py-3">
                        <button
                            type="button"
                            title={item.isVideo ? "Previous video" : "Previous photo"}
                            onClick={slider.previous}
                            className="gallery-control"
                        >
                            <ChevronLeft className="size-5" />
                        </button>
                        <span className="text-sm font-semibold tabular-nums">
                            {slider.index + 1} <span className="mx-1 text-neutral-400">/</span> {items.length}
                        </span>
                        <button
                            type="button"
                            title={item.isVideo ? "Next video" : "Next photo"}
                            onClick={slider.next}
                            className="gallery-control"
                        >
                            <ChevronRight className="size-5" />
                        </button>
                    </div>
                )}
            </div>
        </dialog>
    );
}

export default GalleryViewer;
