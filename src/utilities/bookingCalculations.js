import companyDetails from "../data/companyDetails.json" with { type: "json" };
import bookingSettings from "../data/bookingSettings.json" with { type: "json" };
import trainingCourses from "../data/trainingCourses.json" with { type: "json" };

import { calculateTravelCost } from "../services/distanceService.js";

const priceFormatter = new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: companyDetails.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
});
const dateFormatter = new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: companyDetails.timeZone
});

function formatPrice(amount) {
    // Formats rand for the catalogue and checkout.
    // Parameters: amount (number) in rand. Returns a string, for example "R1 200".

    return priceFormatter.format(amount).replace(/^R\s+/, "R");
}

function formatDate(date) {
    // Displays the selected training day in South African time.
    // Parameters: date (string) in ISO calendar format. Returns a string, for example "18 Jan 2027".

    return dateFormatter.format(new Date(date + "T00:00:00Z"));
}

function getMinimumDate() {
    // Finds the first permitted start date using Redseal's local calendar and notice period.
    // Parameters: None.
    // Returns: A date suitable for the minimum attribute of a date input.
    // Example return: "2027-01-18".

    const localDate = new Intl.DateTimeFormat("sv-SE", {
        timeZone: companyDetails.timeZone
    }).format(new Date());
    const earliestDate = new Date(localDate + "T00:00:00Z");

    earliestDate.setUTCDate(earliestDate.getUTCDate() + bookingSettings.minimumNoticeDays);

    return earliestDate.toISOString().slice(0, 10);
}

function isAvailableDate(date, minimumDate = getMinimumDate()) {
    // Checks whether a requested start date meets the configured scheduling rules.
    // Parameters: date and minimumDate (ISO strings). Returns a boolean, e.g. true.

    if(date < minimumDate || bookingSettings.unavailableDates.includes(date)) return false;
    if(bookingSettings.allowWeekendStarts) return true;

    const weekday = new Date(date + "T00:00:00Z").getUTCDay();

    return weekday > 0 && weekday < 6;
}

function getCourse(courseId) {
    // Looks up a course in the shared catalogue.
    // Parameters: courseId (string). Returns a course such as { id: "hira", ... } or undefined.

    return trainingCourses.find(course => course.id === courseId);
}

function isCartItem(item) {
    // Checks restored selections before using them in pricing or rendering.
    // Parameters: item (object) from browser storage. Returns a boolean, for example true.

    if(!item || typeof item.id !== "string" || !item.id || !getCourse(item.courseId)) return false;
    if(!["redseal", "customer"].includes(item.venue)) return false;
    if(!Number.isSafeInteger(item.trainees) || item.trainees < 1) return false;
    if(typeof item.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) return false;

    const startDate = new Date(item.date + "T00:00:00Z");

    return Number.isFinite(startDate.getTime()) && startDate.toISOString().startsWith(item.date);
}

function calculateCart(selections) {
    // Prices selections using the latest catalogue and counts a shared trip only once.
    // Parameters: selections (array) of course configurations.
    // Returns current items and totals in rand, for example { items: [], total: 0, ... }.

    const { minimumTrainees, maximumTrainees } = bookingSettings;
    const minimumDate = getMinimumDate();
    const journeys = new Set();
    const items = [];
    let trainingCents = 0;
    let travelCents = 0;
    let hasPendingTravel = false;

    for(const selection of selections) {
        const { date, trainees, courseId, venue } = selection;
        const course = getCourse(courseId);
        const address = venue === "customer" ? (selection.address ?? "").trim() : "";
        const distance = address ? selection.distance : null;
        const journey = date + "|" + address.toLowerCase().replace(/\s+/g, " ");
        const sharedTravel = Boolean(address) && journeys.has(journey);
        const travelCost = venue === "redseal" || sharedTravel ? 0 : calculateTravelCost(distance);
        const subtotalCents = Math.round(course.price * 100) * trainees;
        const chargeCents = Math.round((travelCost ?? 0) * 100);
        const valid = isAvailableDate(date, minimumDate) && trainees >= minimumTrainees &&
            (maximumTrainees === null || trainees <= maximumTrainees) &&
            (venue === "redseal" || (address.length >= 5 && address.length <= 240));

        if(travelCost === null) hasPendingTravel = true;
        if(address) journeys.add(journey);

        trainingCents += subtotalCents;
        travelCents += chargeCents;

        items.push({
            ...selection,
            course,
            address,
            distance,
            sharedTravel,
            travelCost,
            subtotal: subtotalCents / 100,
            total: (subtotalCents + chargeCents) / 100,
            valid
        });
    }

    return {
        items,
        trainingSubtotal: trainingCents / 100,
        travelTotal: travelCents / 100,
        total: (trainingCents + travelCents) / 100,
        hasPendingTravel,
        isValid: items.length > 0 && items.every(item => item.valid)
    };
}

export { formatPrice, formatDate, getMinimumDate, isAvailableDate, getCourse, isCartItem, calculateCart };
