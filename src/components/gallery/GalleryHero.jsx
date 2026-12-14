import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import { Play, Pause, ArrowDown, Maximize2, ChevronLeft, ChevronRight } from "lucide-react";

import { useGallerySlider } from "../../hooks/useGallerySlider";
import { useGalleryVisibility } from "../../hooks/useGalleryVisibility";

function GalleryHero({ slides, hasPhotos, hasVideos, reducedMotion, viewerOpen, onOpen }) {
    const heroReference = useRef(null);
    const visible = useGalleryVisibility(heroReference);
    const slider = useGallerySlider(slides);
    const [paused, setPaused] = useState(false);
    const [focused, setFocused] = useState(false);
    const playing = !paused && !reducedMotion && visible && !viewerOpen && !focused;
    const current = slider.item;

    const openSlide = () => {
        // Opens the featured sequence at the active frame. No parameters, returns undefined.

        onOpen(slides, slider.index);
    };

    const toggleRotation = () => {
        // Pauses or resumes automatic advancement. No parameters, returns undefined.

        setPaused(!paused);
        setFocused(false);
    };

    const handleFocus = (event) => {
        // Holds the current slide for keyboard navigation. Takes a focus event, returns undefined.

        setFocused(event.type === "focus" && event.target.matches(":focus-visible"));
    };

    const renderSlides = () => {
        // Renders the crossfading photos behind the hero. No parameters, returns JSX, e.g. <div>...</div>.

        return (
            <div
                aria-hidden="true"
                className="gallery-hero-media absolute inset-y-0 right-0 -z-20 overflow-hidden"
            >
                <div className="gallery-parallax absolute inset-x-0">
                    {slides.map((slide, index) => (
                        <img
                            key={slide.id}
                            src={slide.source}
                            alt=""
                            fetchPriority={index === 0 ? "high" : "low"}
                            data-current={slide === current}
                            style={{ objectPosition: slide.position }}
                            className="gallery-slide absolute inset-0 size-full object-cover"
                        />
                    ))}
                </div>
            </div>
        );
    };

    const renderControls = () => {
        // Displays previous, next and playback controls for multiple slides. No parameters, returns JSX or null.

        if(slides.length < 2) return null;

        return (
            <div
                onFocus={handleFocus}
                onBlur={handleFocus}
                className="gallery-slide-controls flex items-center gap-2"
            >
                <button
                    type="button"
                    title="Previous featured photo"
                    onClick={slider.previous}
                    className="gallery-control"
                >
                    <ChevronLeft className="size-5" />
                </button>
                <button
                    type="button"
                    title="Next featured photo"
                    onClick={slider.next}
                    className="gallery-control"
                >
                    <ChevronRight className="size-5" />
                </button>
                <span
                    aria-hidden="true"
                    className="ml-3 text-sm font-semibold tabular-nums"
                >
                    {String(slider.index + 1).padStart(2, "0")}
                </span>
                <span
                    aria-hidden="true"
                    className="h-0.5 w-6 overflow-hidden rounded-full bg-white/30 min-[360px]:w-12 min-[420px]:w-16 sm:mx-1 sm:w-24"
                >
                    <span
                        key={current.id}
                        data-playing={playing}
                        onAnimationEnd={slider.next}
                        className="gallery-progress block h-full bg-red-500"
                    />
                </span>
                <span
                    aria-hidden="true"
                    className="text-sm tabular-nums text-neutral-300"
                >
                    {String(slides.length).padStart(2, "0")}
                </span>
                {!reducedMotion && (
                    <button
                        type="button"
                        title={paused ? "Play featured slideshow" : "Pause featured slideshow"}
                        onClick={toggleRotation}
                        className="ml-1 grid size-10 place-items-center rounded-full transition-colors hover:bg-white/15"
                    >
                        {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
                    </button>
                )}
            </div>
        );
    };

    return (
        <header
            ref={heroReference}
            aria-label="Gallery highlights"
            onTouchStart={slider.handleTouchStart}
            onTouchEnd={slider.handleTouchEnd}
            className="gallery-hero relative isolate overflow-hidden bg-neutral-950 text-white"
        >
            {renderSlides()}
            <div className="booking-container relative flex flex-col justify-center">
                <div className="gallery-intro">
                    <p className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] uppercase">
                        <span className="h-0.5 w-8 rounded-full bg-red-500" />
                        Redseal Gallery
                    </p>
                    <h1 className="my-4 text-[clamp(2rem,10vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.055em] sm:text-[clamp(2.5rem,5.7vw,5.5rem)]">
                        Safety in <strong className="text-[1.14em] text-red-400">action.</strong>
                    </h1>
                    <p className="max-w-md text-base leading-relaxed text-neutral-200 sm:text-lg">
                        Step inside a Redseal classroom, join a site briefing and meet the people behind the training.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-4 text-xs min-[350px]:text-sm sm:gap-x-7">
                        {hasPhotos && (
                            <Link
                                to="#gallery-collections"
                                title="Browse the photo collections"
                                className="booking-primary"
                            >
                                Browse photos
                                <ArrowDown className="size-4" />
                            </Link>
                        )}
                        {hasVideos && (
                            <Link
                                to="#videos"
                                title="Watch Redseal training videos"
                                className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-red-200"
                            >
                                <Play className="size-4 fill-current" />
                                Watch videos
                            </Link>
                        )}
                    </div>
                </div>
                {current && (
                    <div className="gallery-hero-footer flex items-center justify-between gap-3">
                        {renderControls()}
                        <button
                            type="button"
                            title={`View full photo: ${current.title}`}
                            aria-label={`View full photo: ${current.title}`}
                            aria-haspopup="dialog"
                            onClick={openSlide}
                            className="group ml-auto flex items-center gap-4 text-right max-sm:absolute max-sm:right-[5vw] max-sm:bottom-[clamp(14rem,55vw,19rem)]"
                        >
                            <span
                                aria-live={playing ? "off" : "polite"}
                                className="hidden text-sm font-semibold sm:block"
                            >
                                {current.title}
                            </span>
                            <span className="gallery-control group-hover:bg-red-600">
                                <Maximize2 className="size-4" />
                            </span>
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}

export default GalleryHero;
