import { useRef, useState, useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Copy, Mail, Printer } from "lucide-react";

import companyDetails from "../data/companyDetails.json";
import { formatBookingEmail } from "../utilities/bookingRequest";

import "./Checkout.css";

function BookingConfirmation({ draft, errorMessage, onEdit }) {
    const { state } = useLocation();
    const heading = useRef(null);
    const [copyStatus, setCopyStatus] = useState("");
    const receipt = draft || state;
    const message = draft ? formatBookingEmail(draft) : "";
    const emailLink = `mailto:${companyDetails.email}?subject=Training%20request%20${draft?.bookingReference}&body=${encodeURIComponent(message)}`;

    useEffect(() => {
        // Brings the new summary into view for keyboard and screen reader users.
        // Parameters: None.
        // Returns: undefined. Example return: undefined.

        heading.current?.focus();
        window.scrollTo(0, 0);
    }, []);

    const copyMessage = async () => {
        // Copies the complete request and enables manual selection if clipboard access fails.
        // Parameters: None.
        // Returns: Promise<void>. Example return: Promise<undefined>.

        try {
            await navigator.clipboard.writeText(message);
            setCopyStatus("copied");
        }
        catch {
            setCopyStatus("manual");
        }
    };

    const renderHeader = () => {
        // Distinguishes an unsent draft from a request accepted for email processing.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <header>...</header>.

        return (
            <header className="home-surface-dark rounded-t-3xl bg-neutral-950 p-6 text-white sm:p-9">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-300">
                    {draft ? <Mail className="size-5" /> : <CheckCircle2 className="size-5" />}
                    {companyDetails.name}
                </p>
                <h1
                    ref={heading}
                    tabIndex={-1}
                    className="mt-4 text-3xl font-extrabold tracking-tight outline-none sm:text-4xl"
                >
                    {draft ? "Send your request" : "Request submitted"}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-neutral-200 sm:text-base">
                    {draft
                        ? `Send this message to ${companyDetails.email} from your email app to complete your request.`
                        : "We’ll review your dates and pricing before sending a PayFast link. Your training is awaiting confirmation."}
                </p>
                <p className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm">
                    Reference <strong className="font-mono tracking-wide">{receipt.bookingReference}</strong>
                </p>
            </header>
        );
    };

    const renderDraft = () => {
        // Previews the complete email, omitting long mailto links that could truncate course lists.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <section>...</section>.

        const canOpenEmail = emailLink.length <= 1800;

        return (
            <section className="space-y-4">
                {errorMessage && (
                    <p
                        role="alert"
                        className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
                    >
                        {errorMessage}
                    </p>
                )}
                <div className="flex flex-wrap items-center gap-3 print:hidden">
                    {canOpenEmail && (
                        <a
                            href={emailLink}
                            title="Open this booking in your email application"
                            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-red-600/20 transition-colors hover:bg-red-700"
                        >
                            <Mail className="size-4" />
                            Open email app
                        </a>
                    )}
                    <button
                        type="button"
                        title="Copy the complete booking request"
                        onClick={copyMessage}
                        className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-3 text-sm font-semibold transition-colors hover:border-red-500 hover:text-red-700"
                    >
                        <Copy className="size-4" />
                        Copy request
                    </button>
                    <p
                        role="status"
                        className="text-sm text-neutral-600"
                    >
                        {copyStatus === "copied" && "Copied. Paste into your email app to send."}
                        {copyStatus === "manual" && "Select and copy the text below to send it by email."}
                        {!copyStatus && !canOpenEmail && "Copy this longer request into your email app."}
                    </p>
                </div>
                <p className="rounded-xl bg-neutral-50 p-4 text-sm leading-relaxed whitespace-pre-wrap text-neutral-800 print:p-0">{message}</p>
            </section>
        );
    };

    const renderReceipt = () => {
        // Renders a printable course breakdown from the contact-free navigation state.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <section>...</section>.

        return (
            <section>
                <h2 className="text-xl font-bold tracking-tight">Training summary</h2>
                {receipt.courses.map((course, index) => (
                    <div
                        key={`${course.title}-${index}`}
                        className="break-inside-avoid border-b border-neutral-200 py-5 text-sm leading-relaxed text-neutral-600"
                    >
                        <h3 className="mb-1 text-base font-bold text-neutral-900">{course.title}</h3>
                        <p>{course.date} · {course.duration} · {course.venue}</p>
                        <p>{course.trainees} × {course.price} = {course.subtotal} · Travel {course.travel}</p>
                    </div>
                ))}
                <div className="mt-5 space-y-2 text-sm">
                    <p className="flex justify-between gap-2">Training <span>{receipt.trainingSubtotal}</span></p>
                    <p className="flex justify-between gap-2">Travel <span>{receipt.travelTotal}</span></p>
                    <p className="flex justify-between gap-2 text-lg font-bold">{receipt.totalLabel} <span>{receipt.total}</span></p>
                </div>
            </section>
        );
    };

    if(!receipt?.bookingReference || !receipt.courses?.length) return (
        <Navigate
            to="/bookings"
            replace
        />
    );

    return (
        <div className="booking-container py-10 sm:py-16">
            <article className="checkout-panel checkout-receipt mx-auto max-w-3xl text-neutral-950">
                {renderHeader()}
                <div className="p-5 sm:p-9">
                    {draft ? renderDraft() : renderReceipt()}
                    <div className="mt-6 flex flex-wrap justify-between gap-4 border-t border-neutral-200 pt-5 text-sm font-semibold print:hidden">
                        {draft ? (
                            <button
                                type="button"
                                title="Return to the booking form"
                                onClick={onEdit}
                                className="inline-flex items-center gap-2 transition-colors hover:text-red-700"
                            >
                                <ArrowLeft className="size-4" />
                                Edit details
                            </button>
                        ) : (
                            <Link
                                to="/bookings"
                                title="Return to the training catalogue"
                                className="inline-flex items-center gap-2 transition-colors hover:text-red-700"
                            >
                                <ArrowLeft className="size-4" />
                                Browse courses
                            </Link>
                        )}
                        <button
                            type="button"
                            title="Print or save this summary as a PDF"
                            onClick={window.print}
                            className="inline-flex items-center gap-2 transition-colors hover:text-red-700"
                        >
                            <Printer className="size-4" />
                            Print or save PDF
                        </button>
                    </div>
                </div>
            </article>
        </div>
    );
}

export default BookingConfirmation;
