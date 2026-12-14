import companyDetails from "../data/companyDetails.json";
import { formatDate, formatPrice } from "./bookingCalculations";

function createBookingReference() {
    // Generates a reference for a single checkout attempt, including any retries.
    // Parameters: None.
    // Returns: string - A year and random identifier.
    // Example return: "RS-2027-4F9051A01237".

    const year = new Date().toLocaleString("en-ZA", {
        year: "numeric",
        timeZone: companyDetails.timeZone
    });
    const identifier = crypto.getRandomValues(new Uint16Array(3));
    let reference = "";

    for(const value of identifier) reference += value.toString(16).padStart(4, "0");

    return `RS-${year}-${reference.toUpperCase()}`;
}

function formatCourseRequest(item) {
    // Formats one priced cart item for both email templates.
    // Parameters: item (object) - A validated course selection with its travel estimate.
    // Returns: object - Display-ready course details.
    // Example return: { title: "Work at Heights", date: "18 Jan 2027", ... }.

    const travel = item.travelCost == null ? "Quote required" : formatPrice(item.travelCost);

    return {
        title: item.course.title,
        duration: item.course.duration,
        date: formatDate(item.date),
        trainees: item.trainees,
        venue: item.venue === "customer" ? "Customer premises" : "Redseal training grounds",
        address: item.venue === "customer" ? item.address : companyDetails.trainingAddress,
        price: formatPrice(item.course.price),
        subtotal: formatPrice(item.subtotal),
        travel: item.sharedTravel ? "Shared journey" : travel
    };
}

function createBookingRequest(form, cart, bookingReference) {
    // Takes a snapshot of the contact details and selected courses for submission.
    // Parameters: form (HTMLFormElement), cart (object), bookingReference (string).
    // Returns: object - Parameters for EmailJS or a manually sent email.
    // Example return: { bookingReference: "RS-2027-4F9051A01237", courses: [...], ... }.

    const details = {};
    const travelTotal = formatPrice(cart.travelTotal);

    for(const [name, value] of new FormData(form)) {
        if(name !== "g-recaptcha-response") details[name] = value.trim();
    }

    return {
        ...details,
        bookingReference,
        courses: cart.items.map(formatCourseRequest),
        trainingSubtotal: formatPrice(cart.trainingSubtotal),
        travelTotal: cart.hasPendingTravel ? `${travelTotal} + pending quote` : travelTotal,
        totalLabel: cart.hasPendingTravel ? "Total before pending travel" : "Estimated total",
        total: formatPrice(cart.total)
    };
}

function createBookingReceipt(request) {
    // Excludes contact details and venue addresses from browser history after submission.
    // Parameters: request (object) - The completed booking request.
    // Returns: object - A printable summary of the submitted courses.
    // Example return: { bookingReference: "RS-2027-4F9051A01237", courses: [...], ... }.

    const courses = [];
    const { bookingReference, trainingSubtotal, travelTotal, totalLabel, total } = request;

    for(const course of request.courses) {
        const { address, ...summary } = course;

        courses.push(summary);
    }

    return {
        bookingReference,
        courses,
        trainingSubtotal,
        travelTotal,
        totalLabel,
        total
    };
}

function formatBookingEmail(request) {
    // Prepares a plain text message for customers who send the request themselves.
    // Parameters: request (object) - The formatted booking and contact information.
    // Returns: string - A complete message for the clipboard or the customer's email app.
    // Example return: "Training request RS-2027-4F9051A01237\n...".

    const lines = [
        `Training request ${request.bookingReference}`,
        `${request.firstName} ${request.surname} • ${request.email} • ${request.phone}`
    ];

    if(request.companyName) lines.push(`Company: ${request.companyName}`);
    if(request.registrationNumber) lines.push(`Registration: ${request.registrationNumber}`);
    if(request.vatNumber) lines.push(`VAT: ${request.vatNumber}`);
    if(request.purchaseOrder) lines.push(`Purchase order: ${request.purchaseOrder}`);
    if(request.billingAddress) lines.push(`Billing address: ${request.billingAddress}`);
    if(request.message) lines.push(`Notes: ${request.message}`);

    for(const course of request.courses) {
        lines.push(
            "",
            `${course.title} • ${course.date} • ${course.duration}`,
            `${course.trainees} × ${course.price} = ${course.subtotal}`,
            [course.venue, course.address].filter(Boolean).join(" • "),
            `Travel: ${course.travel}`
        );
    }

    lines.push(
        "",
        `Training: ${request.trainingSubtotal}`,
        `Travel: ${request.travelTotal}`,
        `${request.totalLabel}: ${request.total}`
    );

    return lines.join("\n");
}

export { createBookingReference, createBookingRequest, createBookingReceipt, formatBookingEmail };
