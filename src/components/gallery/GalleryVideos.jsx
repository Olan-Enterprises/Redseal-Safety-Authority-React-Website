import { useRef, useState, useEffect } from "react";
import { Play, Pause, VolumeX, Maximize2 } from "lucide-react";

import { useGalleryVisibility } from "../../hooks/useGalleryVisibility";

function TrainingVideo({ item, index, reducedMotion, viewerOpen, onSelect }) {
    const videoReference = useRef(null);
    const visible = useGalleryVisibility(videoReference);
    const [paused, setPaused] = useState(reducedMotion);
    const [failed, setFailed] = useState(false);
    const [ratio, setRatio] = useState(item.shape === "portrait" ? 9 / 16 : 16 / 9);
    const playing = visible && !paused && !viewerOpen;

    useEffect(() => {
        // Follows changes to the visitor's motion setting. No parameters, returns undefined.

        setPaused(reducedMotion);
    }, [reducedMotion]);

    useEffect(() => {
        // Loads each recording on first sight and pauses it off screen or behind the viewer.
        // No parameters. Returns a cleanup function, e.g. one that pauses the current video.

        const video = videoReference.current;
        let cancelled = false;

        const handleBlockedPlay = (error) => {
            // Offers manual playback when the browser blocks autoplay.
            // Parameters: error (playback rejection). Returns nothing, e.g. undefined.

            if(!cancelled && error.name !== "AbortError") setPaused(true);
        };

        if(visible && !video.hasAttribute("src")) video.src = item.source;
        if(playing) video.play().catch(handleBlockedPlay);

        return () => {
            // Stops decoding and ignores late play errors. No parameters, returns undefined.

            cancelled = true;
            video.pause();
        };
    }, [item.source, playing, visible]);

    const measureVideo = (event) => {
        // Fits future recordings to their native frame shape. Takes a metadata event, returns undefined.

        const { videoWidth, videoHeight } = event.currentTarget;

        if(videoWidth && videoHeight) setRatio(videoWidth / videoHeight);
    };

    const handleError = () => {
        // Replaces playback controls with an original file link on failure. No parameters, returns undefined.

        setFailed(true);
    };

    const togglePlayback = () => {
        // Pauses or resumes this recording. No parameters, returns undefined.

        setPaused(!paused);
    };

    const openVideo = () => {
        // Opens the full-size viewer at the current playback time. No parameters, returns undefined.

        onSelect(index, videoReference.current.currentTime);
    };

    return (
        <article
            style={{ "--video-ratio": ratio }}
            className="gallery-video gallery-reveal"
        >
            <div className="gallery-video-frame relative overflow-hidden rounded-2xl bg-black ring-1 ring-white/15 sm:rounded-3xl">
                <video
                    ref={videoReference}
                    aria-label={item.altText}
                    autoPlay={playing}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={measureVideo}
                    onError={handleError}
                    className="absolute inset-0 size-full object-contain"
                />
                {failed ? (
                    <a
                        href={item.source}
                        title={`Open ${item.title}`}
                        className="absolute inset-0 grid place-items-center bg-neutral-900 p-4 text-center underline"
                    >
                        Open original video
                    </a>
                ) : (
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-linear-to-t from-black/80 to-transparent p-4 pt-10">
                        <button
                            type="button"
                            title={`${paused ? "Play" : "Pause"} ${item.title}`}
                            onClick={togglePlayback}
                            className="gallery-control"
                        >
                            {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
                        </button>
                        <button
                            type="button"
                            title={`Expand video: ${item.title}`}
                            aria-haspopup="dialog"
                            onClick={openVideo}
                            className="gallery-control"
                        >
                            <Maximize2 className="size-4" />
                        </button>
                    </div>
                )}
            </div>
            <h3 className="mt-4 flex items-center gap-2.5 text-base font-semibold tracking-tight sm:text-lg">
                <VolumeX className="size-4 shrink-0 text-red-400" />
                {item.title}
            </h3>
        </article>
    );
}

function GalleryVideos({ videos, reducedMotion, viewerOpen, onOpen }) {
    const selectVideo = (index, time) => {
        // Opens the video collection. Takes a video index and playback time in seconds, returns undefined.

        onOpen(videos, index, time);
    };

    return (
        <section
            id="videos"
            aria-labelledby="gallery-video-heading"
            className="home-surface-dark scroll-mt-14 bg-neutral-950 py-12 text-white sm:scroll-mt-20 sm:py-16 lg:py-20"
        >
            <div className="booking-container">
                <p className="mb-3 flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-red-400 uppercase">
                    <span className="h-0.5 w-8 bg-red-500" />
                    Training videos
                </p>
                <h2
                    id="gallery-video-heading"
                    className="mb-7 text-3xl font-bold tracking-tight sm:mb-9 sm:text-4xl lg:text-5xl"
                >
                    Inside the <strong className="text-red-400">classroom.</strong>
                </h2>
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
                    {videos.map((video, index) => (
                        <TrainingVideo
                            key={video.id}
                            item={video}
                            index={index}
                            reducedMotion={reducedMotion}
                            viewerOpen={viewerOpen}
                            onSelect={selectVideo}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

export default GalleryVideos;
