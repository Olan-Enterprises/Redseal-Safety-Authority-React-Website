const EMAIL_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();
const EMAIL_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
const BOOKING_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_BOOKING_TEMPLATE_ID?.trim();
const EMAIL_TIMEOUT_MILLISECONDS = 20000;

const hasEmailService = Boolean(EMAIL_PUBLIC_KEY && EMAIL_SERVICE_ID && BOOKING_TEMPLATE_ID);
const captchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim();

async function sendBookingRequest(request, captchaResponse) {
    // Sends one booking through the primary EmailJS template and its linked customer reply.
    // Parameters: request (object) - Booking data, captchaResponse (string) - Optional verification token.
    // Returns: Promise resolving when EmailJS accepts the request or rejecting on error or timeout.
    // Example return: Promise<{ status: 200, text: "OK" }>.

    const { send } = await import("@emailjs/browser");
    const parameters = {
        ...request,
        "g-recaptcha-response": captchaResponse || undefined
    };
    const options = {
        publicKey: EMAIL_PUBLIC_KEY,
        limitRate: {
            throttle: 3000
        }
    };
    let timeoutIdentifier;

    const timeout = new Promise((resolve, reject) => {
        // Bounds the wait for a response while preserving an uncertain delivery status.
        // Parameters: resolve and reject (functions) - Promise settlement handlers.
        // Returns: undefined. Example return: undefined.

        timeoutIdentifier = window.setTimeout(reject, EMAIL_TIMEOUT_MILLISECONDS, new Error("Email request timed out."));
    });

    try {
        return await Promise.race([send(EMAIL_SERVICE_ID, BOOKING_TEMPLATE_ID, parameters, options), timeout]);
    }
    finally {
        window.clearTimeout(timeoutIdentifier);
    }
}

export { hasEmailService, captchaSiteKey, sendBookingRequest };
