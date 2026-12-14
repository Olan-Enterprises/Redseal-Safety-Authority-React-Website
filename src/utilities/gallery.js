const GALLERY_PREFIX = "./assets/gallery/";
const VIDEO_EXTENSION = /\.(mp4|webm)$/i;

function formatGalleryTitle(name) {
    // Converts a file or folder slug into a label. Takes a string and returns text, e.g. "Site briefing".

    const title = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();

    return title.charAt(0).toUpperCase() + title.slice(1);
}

function buildGallery(sources, details = {}, titles = {}) {
    // Groups Vite asset URLs by folder and format, using optional captions and collection names.
    // Parameters: sources (path to URL), details (path to metadata), titles (folder to label).
    // Returns a catalogue, e.g. { collections: [...], photos: [...], videos: [...], highlights: [...] }.

    const files = new Map();
    const groups = new Map();
    const photos = [];
    const videos = [];
    const highlights = [];

    for(const [path, source] of Object.entries(sources)) {
        files.set(path.slice(GALLERY_PREFIX.length), source);
    }

    // Preserve the curated order and include new files even before they have captions.
    const orderedPaths = new Set([...Object.keys(details), ...files.keys()]);

    for(const path of orderedPaths) {
        if(!files.has(path)) continue;

        const segments = path.split("/");
        const filename = segments.pop();
        const folder = segments[0] ?? "highlights";
        const collectionId = folder === "videos" || folder === "gallery-collections" ? `photos-${folder}` : encodeURIComponent(folder);
        const metadata = details[path];
        const title = metadata?.title ?? formatGalleryTitle(filename);
        const item = {
            id: path,
            source: files.get(path),
            title,
            altText: metadata?.altText ?? title,
            isVideo: VIDEO_EXTENSION.test(filename),
            collection: titles[folder] ?? formatGalleryTitle(folder),
            ...metadata
        };

        if(item.isVideo) {
            videos.push(item);
            continue;
        }

        if(!groups.has(folder)) {
            groups.set(folder, {
                id: collectionId,
                title: item.collection,
                photos: []
            });
        }

        groups.get(folder).photos.push(item);
        photos.push(item);

        if(item.slide && !item.isIllustrative) highlights.push(item);
    }

    const collections = Array.from(groups.values());
    const firstPhoto = photos.find(photo => {
        // Chooses a real session if the curated slides are removed. Takes a photo, returns a boolean, e.g. true.

        return !photo.isIllustrative;
    });

    highlights.sort((first, second) => {
        // Orders slides independently of the grid. Takes two photos, returns their order difference, e.g. -1.

        return first.slide - second.slide;
    });

    if(!highlights.length && firstPhoto) highlights.push(firstPhoto);

    return {
        collections,
        photos,
        videos,
        highlights
    };
}

export { buildGallery };
