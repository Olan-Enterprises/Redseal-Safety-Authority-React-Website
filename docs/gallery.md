# Adding photos and videos

1. Place a file in an existing collection under `src/assets/gallery/`, or add a folder for a new collection. Use lowercase names with hyphens, such as `first-aid/practice-session.jpeg`.
2. Check `/gallery` with `npm run dev`. The first folder names the collection, and the filename supplies the caption. Photos directly in the gallery folder appear under **Highlights**. Videos from every folder appear in **Training videos**.
3. Run `npm run build` and deploy the updated `dist` folder with your usual site release. Every supported file in the gallery folder becomes public.

The gallery accepts JPG, JPEG, PNG, WebP, AVIF, MP4 and WebM files. Use a browser-compatible video encoding such as H.264 in MP4. The player adapts to the recording's dimensions and starts muted when it comes into view.

## Optional captions and featured photos

Use `mediaDetails` in [galleryCollections.js](../src/galleryCollections.js) to add a description, adjust a crop, or include a photo in the slideshow. Each key is the exact file path relative to `src/assets/gallery/`.

```js
"first-aid/practice-session.jpeg": {
    title: "Practising first aid",
    altText: "A facilitator guiding two learners through a first aid exercise",
    position: "center 35%",
    slide: 5
}
```

Photos with details appear in the order listed, followed by new files. The slideshow follows the numbered `slide` fields. Use `shape: "portrait"` or `shape: "standard"` to set a preview shape before the media loads. The full-size viewer always shows the complete frame.

Mark illustrative images with `isIllustrative: true` to label them and keep them out of the slideshow and scrolling photo strips. Override folder labels in `collectionTitles` when needed, for example to preserve an acronym.
