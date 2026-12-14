import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import { Plus, Maximize2, ArrowUp } from "lucide-react";

const PHOTOS_PER_PAGE = 6;

function GalleryPhoto({ photo, index, onSelect }) {
    const [shape, setShape] = useState(photo.shape);

    const measurePhoto = (event) => {
        // Gives uncategorised uploads a suitable crop once their dimensions are available.
        // Parameters: event (image load). Returns nothing, e.g. undefined.

        if(shape) return;

        const { naturalWidth, naturalHeight } = event.currentTarget;
        const ratio = naturalWidth / naturalHeight;

        if(ratio < 0.9) setShape("portrait");
        else if(ratio < 1.5) setShape("standard");
        else setShape("wide");
    };

    const openPhoto = () => {
        // Opens this photo in the selected collection. No parameters, returns undefined.

        onSelect(index);
    };

    return (
        <button
            type="button"
            title={`View full photo: ${photo.title}`}
            aria-label={`View full photo: ${photo.title}${photo.isIllustrative ? ", illustrative image" : ""}`}
            aria-haspopup="dialog"
            onClick={openPhoto}
            data-shape={shape}
            className="gallery-photo gallery-reveal group @container relative isolate overflow-hidden rounded-2xl bg-neutral-100 text-left text-white outline-offset-4 focus-visible:outline-red-600 sm:rounded-3xl"
        >
            <img
                src={photo.source}
                alt={photo.altText}
                onLoad={measurePhoto}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                style={{ objectPosition: photo.position }}
                className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/85 via-black/45 to-transparent px-3 pt-14 pb-3 @min-[10rem]:px-4 @min-[10rem]:pb-4 @min-[16rem]:px-6 @min-[16rem]:pt-16 @min-[16rem]:pb-6">
                <span className="wrap-anywhere">
                    {photo.isIllustrative && (
                        <span className="mb-1 block text-xs font-medium text-neutral-200">Illustrative image</span>
                    )}
                    <span className="block text-sm leading-tight font-semibold tracking-tight @min-[16rem]:text-lg">{photo.title}</span>
                </span>
                <span className="hidden size-10 shrink-0 place-items-center rounded-full border border-white/35 bg-black/30 transition-colors group-hover:border-red-600 group-hover:bg-red-600 @min-[16rem]:grid">
                    <Maximize2 className="size-4" />
                </span>
            </span>
        </button>
    );
}

function PhotoGrid({ selected, sectionReference, onOpen }) {
    const [limit, setLimit] = useState(PHOTOS_PER_PAGE);
    const photos = selected.photos;
    const remaining = photos.length - limit;
    const visiblePhotos = photos.slice(0, limit);

    const selectPhoto = (index) => {
        // Opens the full collection, including photos beyond the current page.
        // Parameters: index (photo position). Returns nothing, e.g. undefined.

        onOpen(photos, index);
    };

    const changeLimit = () => {
        // Reveals another group of photos or returns to the start of the collection.
        // No parameters, returns undefined.

        if(remaining > 0) {
            setLimit(limit + PHOTOS_PER_PAGE);
            return;
        }

        setLimit(PHOTOS_PER_PAGE);
        sectionReference.current.scrollIntoView();
    };

    return (
        <>
            <p
                aria-live="polite"
                className="sr-only"
            >
                {selected.title}, showing {visiblePhotos.length} of {photos.length} photos
            </p>
            <div className="gallery-grid flex flex-wrap gap-3 sm:gap-5">
                {visiblePhotos.map((photo, index) => (
                    <GalleryPhoto
                        key={photo.id}
                        photo={photo}
                        index={index}
                        onSelect={selectPhoto}
                    />
                ))}
            </div>
            {photos.length > PHOTOS_PER_PAGE && (
                <div className="mt-8 flex justify-center">
                    <button
                        type="button"
                        title={remaining > 0 ? "Show more photos" : "Collapse this collection"}
                        onClick={changeLimit}
                        className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold transition-colors hover:border-red-500 hover:text-red-700"
                    >
                        {remaining > 0 ? <Plus className="size-4" /> : <ArrowUp className="size-4" />}
                        {remaining > 0 ? "Show more photos" : "Show fewer photos"}
                    </button>
                </div>
            )}
        </>
    );
}

function GalleryPhotos({ collections, selected, onOpen }) {
    const sectionReference = useRef(null);

    return (
        <section
            ref={sectionReference}
            id="gallery-collections"
            aria-labelledby="gallery-collections-heading"
            className="booking-container scroll-mt-14 py-12 sm:scroll-mt-20 sm:py-16 lg:py-20"
        >
            <div className="mb-7 flex flex-wrap items-center justify-between gap-5 sm:mb-9">
                <h2
                    id="gallery-collections-heading"
                    className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl lg:text-[2.75rem]"
                >
                    Photo collections<span className="text-red-600">.</span>
                </h2>
                <nav
                    aria-label="Filter photo collections"
                    className="flex flex-wrap gap-2"
                >
                    {collections.map(collection => (
                        <Link
                            key={collection.id}
                            to={`#${collection.id}`}
                            title={`Show ${collection.title.toLowerCase()}`}
                            aria-current={collection === selected ? "true" : undefined}
                            preventScrollReset
                            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-neutral-200 px-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-red-500 hover:text-red-700 aria-current:border-red-600 aria-current:bg-red-600 aria-current:text-white sm:px-4 sm:text-sm"
                        >
                            {collection.title}
                            <span className="text-xs font-medium tabular-nums">{collection.photos.length}</span>
                        </Link>
                    ))}
                </nav>
            </div>
            <PhotoGrid
                key={selected.id}
                selected={selected}
                sectionReference={sectionReference}
                onOpen={onOpen}
            />
        </section>
    );
}

export default GalleryPhotos;
