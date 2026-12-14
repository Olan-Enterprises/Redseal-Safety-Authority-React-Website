import { useRef, useState, useCallback } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { UserRound, ArrowLeft, ArrowRight, ChevronDown, Building2, Mail, ReceiptText, LoaderCircle, ShieldCheck } from "lucide-react";

import { useCart } from "../hooks/useCart";
import { Input } from "../components/ui/input";
import CartItem from "../components/cart/CartItem";
import { Textarea } from "../components/ui/textarea";
import CartTotals from "../components/cart/CartTotals";
import BookingConfirmation from "./BookingConfirmation";
import { getMinimumDate } from "../utilities/bookingCalculations";
import BookingCaptcha from "../components/checkout/BookingCaptcha";
import { hasEmailService, captchaSiteKey, sendBookingRequest } from "../services/emailService";
import { createBookingReference, createBookingRequest, createBookingReceipt } from "../utilities/bookingRequest";

import "./Checkout.css";

const contactFields = [
    {
        name: "firstName",
        label: "First name",
        autoComplete: "given-name"
    },
    {
        name: "surname",
        label: "Surname",
        autoComplete: "family-name"
    },
    {
        name: "email",
        label: "Email address",
        type: "email",
        autoComplete: "email"
    },
    {
        name: "phone",
        label: "Phone number",
        type: "tel",
        autoComplete: "tel"
    }
];
const billingFields = [
    {
        name: "companyName",
        label: "Company name",
        autoComplete: "organization"
    },
    {
        name: "registrationNumber",
        label: "Registration number"
    },
    {
        name: "vatNumber",
        label: "VAT number"
    },
    {
        name: "purchaseOrder",
        label: "Purchase order number"
    }
];

function CheckoutField({ field, required }) {
    return (
        <label className="block min-w-0 space-y-2 text-sm font-semibold text-neutral-800">
            <span>{field.label}</span>
            <Input
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                title={field.type === "tel" ? "Enter a phone number with 7 to 15 digits" : field.label}
                required={required}
                maxLength={field.type === "email" ? 254 : 100}
                pattern={field.type === "tel" ? String.raw`(?:[\s\(\)\+\-]*\d){7,15}[\s\)]*` : ".*\\S.*"}
            />
        </label>
    );
}

function Checkout() {
    const cart = useCart();
    const navigate = useNavigate();
    const bookingReference = useRef(null);
    const submissionInProgress = useRef(false);
    const [isSending, setIsSending] = useState(false);
    const [draft, setDraft] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [captchaUnavailable, setCaptchaUnavailable] = useState(false);
    const [failedRequest, setFailedRequest] = useState(null);
    const isAutomatic = hasEmailService && !captchaUnavailable;

    const handleCaptchaUnavailable = useCallback(() => {
        // Keeps manual booking available when Google verification cannot load.
        // Parameters: None.
        // Returns: undefined. Example return: undefined.

        setErrorMessage("");
        setCaptchaUnavailable(true);
    }, []);

    const retryCaptcha = () => {
        // Remounts verification without discarding checkout fields. No parameters, returns undefined.

        setCaptchaUnavailable(false);
    };

    const prepareDraft = () => {
        // Prepares a manual email only when the customer selects that option.
        // Parameters: None. Returns nothing, e.g. undefined.

        setDraft(failedRequest);
    };

    const editDraft = () => {
        // Restores the existing form without saving customer details to browser storage.
        // Parameters: None.
        // Returns: undefined. Example return: undefined.

        setDraft(null);
        setFailedRequest(null);
        setErrorMessage("");
        window.scrollTo(0, 0);
    };

    const handleSubmit = async (event) => {
        // Checks the latest dates, then sends one request or prepares a manual draft.
        // Parameters: event (React.FormEvent) - The checkout submission.
        // Returns: Promise<void>. Example return: Promise<undefined>.

        event.preventDefault();

        if(submissionInProgress.current || !cart.isValid) return;

        const form = event.currentTarget;
        const minimumDate = getMinimumDate();
        const captchaResponse = new FormData(form).get("g-recaptcha-response");

        for(const item of cart.items) {
            if(item.date < minimumDate) {
                setErrorMessage(`Please choose a new date for ${item.course.title} before continuing.`);
                return;
            }
        }

        if(isAutomatic && captchaSiteKey && !captchaResponse) {
            setErrorMessage("Complete the verification checkbox before submitting.");
            return;
        }

        bookingReference.current ??= createBookingReference();

        const request = createBookingRequest(form, cart, bookingReference.current);

        if(!isAutomatic) {
            setDraft(request);
            return;
        }

        submissionInProgress.current = true;
        setErrorMessage("");
        setFailedRequest(null);
        setIsSending(true);

        try {
            await sendBookingRequest(request, captchaResponse);
        }
        catch(error) {
            const status = error.status ? ` (HTTP ${error.status})` : "";
            const description = error.text || error.message || "Unknown error";
            const reason = error.status === 429
                ? "Too many email requests. Wait before trying again."
                : `EmailJS could not confirm delivery${status}. Check your inbox before retrying.`;

            if(import.meta.env.DEV) console.error("Booking email failed" + status, description);

            submissionInProgress.current = false;

            setIsSending(false);
            setErrorMessage(reason);
            setFailedRequest(request);
            return;
        }

        if(!form.isConnected) return;

        // Keep the form locked until the confirmation route replaces checkout.
        cart.clearCart();
        navigate("/booking/confirmation", {
            replace: true,
            state: createBookingReceipt(request)
        });
    };

    const renderHeader = () => {
        // Introduces the checkout and links back to the cart.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <header>...</header>.

        return (
            <header
                data-booking-reveal
                className="mb-8 sm:mb-10"
            >
                <Link
                    to="/cart"
                    title="Review your training cart"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 transition-colors hover:text-red-700"
                >
                    <ArrowLeft className="size-4 transition-transform motion-safe:group-hover:-translate-x-1" />
                    Back to cart
                </Link>
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl">
                    Training <strong className="shimmer-text-red">checkout</strong>
                </h1>
                <p className="mt-4 max-w-2xl leading-relaxed text-neutral-600">
                    Review your courses and tell us how to reach you. We’ll confirm your dates and final price before payment.
                </p>
            </header>
        );
    };

    const renderContactDetails = () => {
        // Collects the booking contact and optional invoicing or access requirements.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <section>...</section>.

        return (
            <section
                data-booking-reveal
                className="checkout-panel min-w-0 space-y-6 p-5 sm:p-8"
            >
                <div className="flex items-center gap-3">
                    <span className="rounded-2xl bg-red-50 p-3 text-red-600">
                        <UserRound className="size-5" />
                    </span>
                    <h2 className="text-2xl font-bold tracking-tight">Contact details</h2>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    {contactFields.map(field => (
                        <CheckoutField
                            key={field.name}
                            field={field}
                            required
                        />
                    ))}
                </div>
                <details className="group border-y border-neutral-200">
                    <summary
                        title="Show or hide optional company information"
                        className="flex cursor-pointer list-none items-center gap-3 py-5 text-sm font-semibold transition-colors hover:text-red-700"
                    >
                        <Building2 className="size-5 shrink-0 text-red-600" />
                        <span>Company &amp; billing details <span className="font-normal text-neutral-500">(optional)</span></span>
                        <ChevronDown className="ml-auto size-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="grid gap-5 pb-6 sm:grid-cols-2">
                        {billingFields.map(field => (
                            <CheckoutField
                                key={field.name}
                                field={field}
                            />
                        ))}
                        <label className="space-y-2 text-sm font-semibold text-neutral-800 sm:col-span-2">
                            <span>Billing address</span>
                            <Textarea
                                name="billingAddress"
                                title="Enter the billing address"
                                maxLength={320}
                            />
                        </label>
                    </div>
                </details>
                <label className="block space-y-2 text-sm font-semibold text-neutral-800">
                    <span>Training notes <span className="font-normal text-neutral-500">(optional)</span></span>
                    <Textarea
                        name="message"
                        title="Add any special training requirements"
                        placeholder="Preferred start times, site access or accessibility needs…"
                        maxLength={1200}
                    />
                </label>
            </section>
        );
    };

    const renderSubmission = () => {
        // Makes the provisional booking and separate PayFast payment step explicit.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <div>...</div>.

        const action = isAutomatic ? "Submit booking request" : "Prepare booking email";

        return (
            <div className="mt-6 space-y-5">
                <label className="flex cursor-pointer gap-3 text-sm leading-relaxed text-neutral-700">
                    <input
                        type="checkbox"
                        title="Agree to share your details for this booking request"
                        className="mt-0.5 size-5 shrink-0 accent-red-600"
                        required
                    />
                    <span>
                        I agree to share these details with Redseal{isAutomatic && " through EmailJS"} for this request.
                        My dates and price are subject to confirmation.
                    </span>
                </label>
                {isAutomatic && captchaSiteKey && !draft && <BookingCaptcha
                    key={failedRequest ? "retry" : "initial"}
                    onUnavailable={handleCaptchaUnavailable}
                />}
                {!isAutomatic && (
                    <div
                        role="alert"
                        className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
                    >
                        {captchaUnavailable ? "reCAPTCHA could not load or complete verification. " : "Automatic email is not configured. "}
                        {captchaUnavailable && (
                            <button
                                type="button"
                                title="Retry reCAPTCHA verification"
                                onClick={retryCaptcha}
                                className="font-semibold underline"
                            >
                                Retry verification
                            </button>
                        )}
                    </div>
                )}
                {(!cart.isValid || errorMessage) && (
                    <p
                        role="alert"
                        className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
                    >
                        {cart.isValid ? errorMessage : "Edit the highlighted course details before continuing."}
                    </p>
                )}
                <button
                    type="submit"
                    title={action}
                    disabled={!cart.isValid || isSending}
                    className="booking-primary min-h-13 w-full text-sm shadow-lg shadow-red-600/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                >
                    {isSending ? "Sending request…" : action}
                    {isSending ? <LoaderCircle className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
                </button>
                {failedRequest && isAutomatic && cart.isValid && (
                    <button
                        type="button"
                        title="Prepare an email to send manually"
                        className="text-sm font-semibold text-red-700 underline"
                        onClick={prepareDraft}
                    >
                        Prepare a manual email instead
                    </button>
                )}
                {!isAutomatic && (
                    <p className="flex items-start gap-2 text-sm leading-relaxed text-neutral-600">
                        <Mail className="mt-0.5 size-4 shrink-0" />
                        You’ll review the message and send it from your email app.
                    </p>
                )}
                <div className="flex items-start gap-3 rounded-2xl bg-neutral-50 p-4">
                    <ShieldCheck className="size-5 shrink-0 text-red-600" />
                    <p className="text-sm leading-relaxed text-neutral-600">
                        <strong className="block text-neutral-900">No payment today</strong>
                        Redseal will email a secure PayFast link once your arrangements are confirmed.
                    </p>
                </div>
            </div>
        );
    };

    const renderSummary = () => {
        // Lists editable courses, shared cart pricing and the final request controls.
        // Parameters: None.
        // Returns: JSX.Element. Example return: <section>...</section>.

        return (
            <section
                data-booking-reveal
                className="checkout-panel min-w-0 p-5 sm:p-8"
            >
                <div className="flex items-center gap-3">
                    <span className="rounded-2xl bg-red-50 p-3 text-red-600">
                        <ReceiptText className="size-5" />
                    </span>
                    <h2 className="text-2xl font-bold tracking-tight">Booking summary</h2>
                    <span className="ml-auto rounded-full bg-neutral-100 px-3 py-1 text-sm font-bold">{cart.items.length}</span>
                </div>
                <div className="my-6 space-y-4">
                    {cart.items.map(item => (
                        <CartItem
                            key={item.id}
                            item={item}
                            compact
                        />
                    ))}
                </div>
                <CartTotals />
                {renderSubmission()}
            </section>
        );
    };

    if(!cart.items.length && !draft && !isSending) return (
        <Navigate
            to="/bookings"
            replace
        />
    );

    return (
        <>
            {draft && (
                <BookingConfirmation
                    draft={draft}
                    errorMessage={errorMessage}
                    onEdit={editDraft}
                />
            )}
            <div hidden={Boolean(draft)}>
                <div className="booking-container py-8 text-neutral-950 sm:py-12 lg:py-16">
                    {renderHeader()}
                    <form onSubmit={handleSubmit}>
                        <fieldset
                            disabled={isSending}
                            className="grid min-w-0 items-start gap-6 lg:grid-cols-[1.12fr_1fr] lg:gap-8"
                        >
                            {renderContactDetails()}
                            {renderSummary()}
                        </fieldset>
                    </form>
                </div>
            </div>
        </>
    );
}

export default Checkout;
