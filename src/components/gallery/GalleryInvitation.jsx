import { useRef, useState } from "react";
import { Play, Pause, ArrowUpRight } from "lucide-react";

import { useGalleryVisibility } from "../../hooks/useGalleryVisibility";

function PhotoReel({ photos }) {
    return (
        <div className="gallery-reel flex w-max">
            {[0, 1].map(copy => (
                <div
                    key={copy}
                    className="flex gap-3 pr-3"
                >
                    {photos.map(photo => (
                        <img
                            key={photo.id}
                            src={photo.source}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            style={{ objectPosition: photo.position }}
                            className={`h-32 rounded-2xl object-cover sm:h-40 ${photo.shape === "portrait" ? "aspect-4/5" : "aspect-3/2"}`}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}

function GalleryInvitation({ photos, reducedMotion, viewerOpen }) {
    const sectionReference = useRef(null);
    const visible = useGalleryVisibility(sectionReference);
    const [paused, setPaused] = useState(false);
    const playing = visible && !paused && !viewerOpen && !reducedMotion;
    const middle = Math.ceil(photos.length / 2);

    const toggleReels = () => {
        // Toggles both looping photo rows. No parameters, returns undefined.

        setPaused(!paused);
    };

    return (
        <section
            ref={sectionReference}
            className="booking-container grid items-center gap-8 py-14 sm:py-20 lg:grid-cols-[2fr_3fr] lg:gap-12"
        >
            <div className="gallery-reveal">
                <h2 className="max-w-md text-3xl leading-tight font-bold tracking-tight text-balance text-neutral-950 sm:text-4xl lg:text-5xl">
                    Ready to train <strong className="whitespace-nowrap text-red-600">with us?</strong>
                </h2>
                <a
                    href="/bookings"
                    title="Browse Redseal training courses and book a date"
                    className="booking-primary mt-6 text-sm"
                >
                    Browse courses
                    <ArrowUpRight className="size-4" />
                </a>
            </div>
            {photos.length > 0 && (
                <div className="relative min-w-0">
                    <div
                        aria-hidden="true"
                        data-playing={playing}
                        className="gallery-reels grid gap-3 overflow-hidden"
                    >
                        <PhotoReel photos={photos.slice(0, middle)} />
                        {middle < photos.length && <PhotoReel photos={photos.slice(middle)} />}
                    </div>
                    {!reducedMotion && (
                        <button
                            type="button"
                            title={paused ? "Play scrolling photos" : "Pause scrolling photos"}
                            onClick={toggleReels}
                            className="gallery-control absolute top-3 right-6 sm:right-10"
                        >
                            {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
                        </button>
                    )}
                </div>
            )}
        </section>
    );
}

export default GalleryInvitation;
