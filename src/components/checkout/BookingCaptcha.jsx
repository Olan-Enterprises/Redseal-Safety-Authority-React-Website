import { useRef, useEffect } from "react";

import { captchaSiteKey } from "../../services/emailService";

let captchaLoader;

function loadCaptcha() {
    // Reuses one explicit reCAPTCHA loader across navigation and retries.
    // Parameters: None.
    // Returns: Promise resolving once Google is ready to render the widget.
    // Example return: Promise<undefined>.

    if(captchaLoader) return captchaLoader;

    captchaLoader = new Promise((resolve, reject) => {
        // Registers Google's callback before adding the asynchronous script.
        // Parameters: resolve and reject (functions) - Promise settlement handlers.
        // Returns: undefined. Example return: undefined.

        const script = document.createElement("script");

        window.redsealCaptchaReady = resolve;
        script.src = "https://www.google.com/recaptcha/api.js?onload=redsealCaptchaReady&render=explicit";
        script.onerror = () => {
            // Allows another script request after a network error. No parameters, returns undefined.

            captchaLoader = null;
            script.remove();
            reject(new Error("reCAPTCHA script unavailable"));
        };
        document.head.appendChild(script);
    });

    return captchaLoader;
}

function BookingCaptcha({ onUnavailable }) {
    const container = useRef(null);

    useEffect(() => {
        // Renders verification only on a configured checkout and ignores stale callbacks.
        // Parameters: None.
        // Returns: function - Removes the timeout and suppresses late rendering.
        // Example return: () => window.clearTimeout(timer).

        const element = container.current;
        const timer = window.setTimeout(onUnavailable, 15000);
        let active = true;

        const renderChallenge = () => {
            // Adds a checkbox and hidden token to the form.
            // Parameters: None.
            // Returns: undefined. Example return: undefined.

            if(!active) return;

            window.clearTimeout(timer);
            window.grecaptcha.render(element, {
                sitekey: captchaSiteKey,
                size: element.clientWidth < 304 ? "compact" : "normal",
                "error-callback": onUnavailable
            });
        };

        const cancelChallenge = () => {
            // Prevents a delayed script load from touching a removed element.
            // Parameters: None.
            // Returns: undefined. Example return: undefined.

            active = false;
            window.clearTimeout(timer);
        };

        loadCaptcha().then(renderChallenge).catch(error => {
            // Reports a failed widget only for the mounted form. Takes an error and returns undefined.

            if(!active) return;
            if(import.meta.env.DEV) console.error("reCAPTCHA failed", error.message);

            onUnavailable();
        });

        return cancelChallenge;
    }, [onUnavailable]);

    return <div ref={container} />;
}

export default BookingCaptcha;
