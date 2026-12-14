import { buildGallery } from "./utilities/gallery.js";

const sources = import.meta.glob("./assets/gallery/**/*.{jpg,jpeg,png,webp,avif,mp4,webm,JPG,JPEG,PNG,WEBP,AVIF,MP4,WEBM}", {
    eager: true,
    query: "?url",
    import: "default"
});
const collectionTitles = {
    "on-site-safety": "On-site safety",
    "classroom-training": "Classroom training",
    "course-completions": "Course completions"
};
const mediaDetails = {
    "classroom-training/group-workbook-session.jpeg": {
        title: "Working through the course material",
        altText: "Learners following the lesson with their workbooks open at their desks",
        position: "center 40%",
        slide: 2
    },
    "course-completions/certificate-recipient.jpeg": {
        title: "Certificate in hand",
        altText: "A learner in an orange high-visibility vest holding his certificate",
        shape: "portrait",
        position: "center 20%"
    },
    "on-site-safety/safety-checklist.jpeg": {
        title: "Checking the details",
        altText: "A participant in a reflective vest reading through a checklist",
        shape: "portrait",
        position: "center 26%"
    },
    "classroom-training/presenting-to-the-class.jpeg": {
        title: "Presenting to the class",
        altText: "A facilitator standing at the front of the classroom with a handout",
        shape: "portrait",
        position: "center 30%"
    },
    "classroom-training/one-to-one-guidance.jpeg": {
        title: "One-to-one guidance",
        altText: "Two people at a desk reviewing an exercise together",
        slide: 3,
        position: "center 28%"
    },
    "course-completions/congratulatory-handshake.jpeg": {
        title: "A congratulatory handshake",
        altText: "A facilitator and a learner shaking hands beside a desk",
        shape: "portrait",
        position: "center 32%"
    },
    "on-site-safety/outdoor-team-briefing.jpeg": {
        title: "On-site briefing",
        altText: "The team gathered outside in reflective vests for a site briefing",
        shape: "standard",
        slide: 1,
        position: "center 47%"
    },
    "classroom-training/facilitator-leading-the-class.jpeg": {
        title: "Leading the session",
        altText: "A facilitator in a high-visibility vest facing four learners in a classroom",
        slide: 4,
        position: "62% 38%"
    },
    "classroom-training/reviewing-the-workbook.jpeg": {
        title: "Reviewing the workbook",
        altText: "A learner seated by the classroom wall studying a workbook",
        shape: "portrait",
        position: "center 46%"
    },
    "classroom-training/classroom-discussion.jpeg": {
        title: "Classroom discussion",
        altText: "Learners looking towards the facilitator during a discussion",
        position: "center 42%"
    },
    "classroom-training/written-assessment.jpeg": {
        title: "Written assessment",
        altText: "Two learners completing written work at a classroom table"
    },
    "on-site-safety/site-walkthrough.webp": {
        title: "Site walkthrough",
        altText: "Workers in hard hats checking a clipboard outside a workshop",
        shape: "standard",
        position: "65% center",
        isIllustrative: true
    },
    "classroom-training/first-aid-practice.webp": {
        title: "First aid practice",
        altText: "A trainer demonstrating CPR on a practice mannequin",
        shape: "standard",
        isIllustrative: true
    },
    "course-completions/training-completion.webp": {
        title: "Finishing the course",
        altText: "A facilitator handing over a certificate as the group applauds",
        shape: "standard",
        isIllustrative: true
    },
    "classroom-training/facilitator-led-briefing.mp4": {
        title: "Leading a classroom briefing",
        altText: "A facilitator discusses the training material with learners seated at their desks"
    },
    "classroom-training/classroom-workbook-discussion.mp4": {
        title: "The workbook session",
        altText: "A facilitator shares worksheets and guides learners through a group discussion",
        shape: "portrait"
    }
};
const { collections, photos, videos, highlights } = buildGallery(sources, mediaDetails, collectionTitles);

export { collections, photos, videos, highlights };
