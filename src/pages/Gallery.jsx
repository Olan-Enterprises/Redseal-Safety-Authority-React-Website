import Lenis from "lenis";
import { useLocation } from "react-router-dom";
import { useRef, useState, useEffect } from "react";

import Footer from "../components/Footer";
import TopNavigation from "../components/TopNavigation";
import GalleryHero from "../components/gallery/GalleryHero";
import GalleryPhotos from "../components/gallery/GalleryPhotos";
import GalleryVideos from "../components/gallery/GalleryVideos";
import GalleryViewer from "../components/gallery/GalleryViewer";
import GalleryInvitation from "../components/gallery/GalleryInvitation";

import { photos, videos, highlights, collections } from "../galleryCollections";

import "./Gallery.css";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const allPhotos = {
    id: "gallery-collections",
    title: "All photos",
    photos
};
const photoCollections = [allPhotos, ...collections];
const reelPhotos = photos.filter(photo => {
    // Excludes illustrative images from the decorative reels. Takes a photo and returns a boolean, e.g. true.

    return !photo.isIllustrative;
}).slice(0, 12);

function Gallery() {
    const { hash, key } = useLocation();
    const scrollReference = useRef(null);
    const [selection, setSelection] = useState(null);
    const [reducedMotion, setReducedMotion] = useState(window.matchMedia(REDUCED_MOTION).matches);
    const viewerOpen = Boolean(selection);
    const selected = photoCollections.find(collection => {
        // Matches the page fragment to a collection. Takes one collection and returns a boolean, e.g. true.

        return hash === `#${collection.id}`;
    }) ?? allPhotos;

    useEffect(() => {
        // Keeps playback and scrolling in sync with motion preferences.
        // No parameters. Returns cleanup, e.g. a function removing the media query listener.

        const preference = window.matchMedia(REDUCED_MOTION);

        const updateMotion = () => {
            // Reads the current motion preference. No parameters, returns undefined.

            setReducedMotion(preference.matches);
        };

        preference.addEventListener("change", updateMotion);

        return () => {
            // Removes the preference observer on unmount. No parameters, returns undefined.

            preference.removeEventListener("change", updateMotion);
        };
    }, []);

    useEffect(() => {
        // Enables smooth scrolling only while the gallery is interactive.
        // No parameters. Returns a Lenis cleanup function or undefined for native scrolling.

        if(reducedMotion || viewerOpen) return;

        const scroll = new Lenis({
            autoRaf: true
        });

        scrollReference.current = scroll;

        return () => {
            // Releases the animation frame and wheel listeners. No parameters, returns undefined.

            scroll.destroy();
            scrollReference.current = null;
        };
    }, [reducedMotion, viewerOpen]);

    useEffect(() => {
        // Restores collection links, including deep links opened before this route finished loading.
        // No parameters. Returns nothing, e.g. undefined.

        if(!hash) return;

        const target = document.getElementById(hash === "#videos" ? "videos" : allPhotos.id);

        if(!target) return;

        if(scrollReference.current) scrollReference.current.scrollTo(target);
        else target.scrollIntoView();
    }, [hash, key]);

    const openViewer = (items, index, time = 0) => {
        // Opens the selected media sequence. Takes an array, starting index and optional video time.
        // Returns nothing, e.g. undefined after opening the requested photo.

        setSelection({
            items,
            index,
            time
        });
    };

    const closeViewer = () => {
        // Dismisses the full-size gallery and releases the playback pause. No parameters, returns undefined.

        setSelection(null);
    };

    const renderHero = () => {
        // Introduces the available gallery sections. No parameters, returns JSX, e.g. <GalleryHero />.

        return (
            <GalleryHero
                slides={highlights}
                hasPhotos={photos.length > 0}
                hasVideos={videos.length > 0}
                reducedMotion={reducedMotion}
                viewerOpen={viewerOpen}
                onOpen={openViewer}
            />
        );
    };

    const renderCollections = () => {
        // Shows the selected collection when photos exist. No parameters, returns JSX or null.

        if(!photos.length) return null;

        return (
            <GalleryPhotos
                collections={photoCollections}
                selected={selected}
                onOpen={openViewer}
            />
        );
    };

    const renderVideos = () => {
        // Displays the video section when recordings are available. No parameters, returns JSX or null.

        if(!videos.length) return null;

        return (
            <GalleryVideos
                videos={videos}
                reducedMotion={reducedMotion}
                viewerOpen={viewerOpen}
                onOpen={openViewer}
            />
        );
    };

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <TopNavigation />
            <main className="flex-1">
                {renderHero()}
                {renderCollections()}
                {renderVideos()}
                <GalleryInvitation
                    photos={reelPhotos}
                    reducedMotion={reducedMotion}
                    viewerOpen={viewerOpen}
                />
            </main>
            <Footer />
            {selection && (
                <GalleryViewer
                    selection={selection}
                    onClose={closeViewer}
                />
            )}
        </div>
    );
}

export default Gallery;
