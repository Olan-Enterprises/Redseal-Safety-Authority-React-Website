import test from "node:test";
import assert from "node:assert/strict";

import { buildGallery } from "../src/utilities/gallery.js";

test("New files get titles and collections from their paths without extra configuration", () => {
    // Checks filename labels and grouping for uncatalogued media. No parameters, returns undefined.

    const gallery = buildGallery({
        "./assets/gallery/training-day.JPG": "/training.jpg",
        "./assets/gallery/fire-safety/team_exercise.webp": "/team.webp",
        "./assets/gallery/fire-safety/session-2/practice.png": "/practice.png",
        "./assets/gallery/fire-safety/briefing.MP4": "/briefing.mp4",
        "./assets/gallery/demonstrations/class.webm": "/class.webm"
    });

    assert.equal(gallery.photos.length, 3);
    assert.equal(gallery.videos.length, 2);
    assert.equal(gallery.photos[0].title, "Training day");
    assert.equal(gallery.photos[1].altText, "Team exercise");
    assert.equal(gallery.collections.length, 2);
    assert.equal(gallery.collections[0].title, "Highlights");
    assert.equal(gallery.collections[1].id, "fire-safety");
    assert.equal(gallery.collections[1].photos.length, 2);
    assert.equal(gallery.videos[0].collection, "Fire safety");
    assert.equal(gallery.videos[1].source, "/class.webm");
    assert.deepEqual(gallery.highlights, [gallery.photos[0]]);
});

test("Slides can have their own order while the photo grid keeps the configured order", () => {
    // Checks captions, stale metadata, ordering and illustrative photos. No parameters, returns undefined.

    const sources = {
        "./assets/gallery/on-site/arrival.jpeg": "/arrival.jpeg",
        "./assets/gallery/on-site/briefing.jpeg": "/briefing.jpeg",
        "./assets/gallery/on-site/example.webp": "/example.webp",
        "./assets/gallery/on-site/new-photo.jpg": "/new.jpg"
    };
    const details = {
        "on-site/removed.jpeg": {
            slide: 1
        },
        "on-site/briefing.jpeg": {
            title: "Team briefing",
            altText: "The group gathered outside",
            slide: 2
        },
        "on-site/arrival.jpeg": {
            slide: 1
        },
        "on-site/example.webp": {
            slide: 3,
            isIllustrative: true
        }
    };
    const gallery = buildGallery(sources, details, {
        "on-site": "On-site training"
    });

    assert.equal(gallery.collections[0].title, "On-site training");
    assert.equal(gallery.photos.length, 4);
    assert.equal(gallery.photos[0].title, "Team briefing");
    assert.equal(gallery.photos[0].altText, "The group gathered outside");
    assert.equal(gallery.photos[3].title, "New photo");
    assert.deepEqual(gallery.highlights, [gallery.photos[1], gallery.photos[0]]);
});

test("Video-only collections do not create empty filters or photo slides", () => {
    // Checks the gallery with only one clip. No parameters, returns undefined.

    const gallery = buildGallery({
        "./assets/gallery/videos/first-aid.mp4": "/first-aid.mp4"
    });

    assert.equal(gallery.videos[0].title, "First aid");
    assert.deepEqual(gallery.photos, []);
    assert.deepEqual(gallery.collections, []);
    assert.deepEqual(gallery.highlights, []);
});
