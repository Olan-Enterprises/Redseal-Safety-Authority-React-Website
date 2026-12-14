import { Mail } from "lucide-react";
import { useId, useRef, useState } from "react";

import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { WhatsAppIcon } from "./WhatsAppFloatingWidget";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

import companyDetails from "../data/companyDetails.json";

const FORMSPREE_FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim();

const emailMessages = {
    sent: "Thank you. Your enquiry has been submitted to Redseal.",
    limited: "Too many enquiries at once. Please wait a few minutes or use WhatsApp.",
    failed: "We couldn’t confirm your email submission. Please try again later or use WhatsApp."
};
const contactServiceOptions = [
    "Working at Heights & Fall Protection",
    "Basic & Advanced Fire Fighting",
    "First Aid Levels 1, 2 & 3",
    "Legal Liability (OHS Act 16.1 & 16.2)",
    "Hazard Identification & Risk Assessment (HIRA)",
    "Hazardous Chemicals (HAZCHEM)",
    "Power Tools Safety",
    "Health & Safety Files and Compliance Audits",
    "General Occupational Safety Consultation"
];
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
        name: "phone",
        label: "Phone number",
        type: "tel",
        autoComplete: "tel"
    },
    {
        name: "email",
        label: "Email address",
        type: "email",
        autoComplete: "email"
    }
];

function ContactForm() {
    const formId = useId();
    const serviceTriggerReference = useRef(null);
    const [selectedService, setSelectedService] = useState("");
    const [hasServiceError, setHasServiceError] = useState(false);
    const [emailStatus, setEmailStatus] = useState("");
    const isSending = emailStatus === "sending";

    const clearEmailStatus = () => {
        // Clears feedback when the customer edits an enquiry.
        // Parameters: None.
        // Returns: undefined.
        // Example return: undefined.

        if(!isSending) setEmailStatus("");
    };

    const handleServiceChange = (service) => {
        // Stores the selected service and clears its validation error.
        // Parameters: service (string) - The service selected in the dropdown.
        // Returns: undefined.
        // Example return: undefined.

        setSelectedService(service);
        setHasServiceError(false);
        clearEmailStatus();
    };

    const sendEmailEnquiry = async (form, formData) => {
        // Sends the enquiry through Formspree and retains the fields if submission fails.
        // Parameters: form (HTMLFormElement), formData (FormData) - Completed enquiry fields.
        // Returns: Promise<void> - Resolves after updating the form and its status.
        // Example return: Promise<undefined>.

        formData.set("service", selectedService);
        setEmailStatus("sending");

        try {
            const response = await fetch(`https://formspree.io/f/${encodeURIComponent(FORMSPREE_FORM_ID)}`, {
                method: "POST",
                headers: {
                    Accept: "application/json"
                },
                body: formData,
                signal: AbortSignal.timeout(20000)
            });

            if(!response.ok) {
                setEmailStatus(response.status === 429 ? "limited" : "failed");
                return;
            }

            form.reset();
            setSelectedService("");
            setEmailStatus("sent");
        }
        catch {
            setEmailStatus("failed");
        }
    };

    const handleSubmit = (event) => {
        // Routes the validated enquiry to the selected email or WhatsApp action.
        // Parameters: event (React.FormEvent) - The enquiry form's submit event.
        // Returns: undefined.
        // Example return: undefined.

        event.preventDefault();

        if(isSending) return;

        if(!selectedService) {
            setHasServiceError(true);
            serviceTriggerReference.current.focus();
            return;
        }

        const formData = new FormData(event.currentTarget);

        if(FORMSPREE_FORM_ID && event.nativeEvent.submitter?.value === "email") {
            sendEmailEnquiry(event.currentTarget, formData);
            return;
        }

        const firstName = formData.get("firstName").trim();
        const surname = formData.get("surname").trim();
        const phone = formData.get("phone").trim();
        const email = formData.get("email").trim();
        const message = formData.get("message").trim();
        const enquiry = [
            "*Redseal Safety Authority enquiry*",
            "",
            `*Name:* ${firstName} ${surname}`,
            `*Phone:* ${phone}`,
            `*Email:* ${email}`,
            `*Service:* ${selectedService}`,
            "",
            "*Message:*",
            message
        ].join("\n");

        window.open(`https://wa.me/${companyDetails.whatsapp}?text=${encodeURIComponent(enquiry)}`, "_blank", "noopener,noreferrer");
    };

    return (
        <form
            onSubmit={handleSubmit}
            onInput={clearEmailStatus}
            className="min-w-0 rounded-3xl border border-neutral-200 bg-white p-5 shadow-lg shadow-neutral-950/5 sm:p-8"
        >
            <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
                Send an enquiry
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {FORMSPREE_FORM_ID
                    ? "Review your enquiry in WhatsApp before sending, or send your details and message to Redseal by email through Formspree."
                    : "We’ll prepare your message for you to review and send in WhatsApp."}
            </p>
            <fieldset
                disabled={isSending}
                className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2"
            >
                {
                    contactFields.map(field => (
                        <div
                            key={field.name}
                            className="min-w-0 space-y-1.5"
                        >
                            <label
                                htmlFor={`${formId}-${field.name}`}
                                className="block text-sm font-semibold text-neutral-800"
                            >
                                {field.label}
                            </label>
                            <Input
                                id={`${formId}-${field.name}`}
                                name={field.name}
                                type={field.type}
                                autoComplete={field.autoComplete}
                                title={field.label}
                                pattern={field.type === "email" ? undefined : ".*\\S.*"}
                                required
                            />
                        </div>
                    ))
                }
                <div className="min-w-0 space-y-1.5 sm:col-span-2">
                    <label
                        htmlFor={`${formId}-service`}
                        className="block text-sm font-semibold text-neutral-800"
                    >
                        Service of interest
                    </label>
                    <Select
                        value={selectedService}
                        onValueChange={handleServiceChange}
                    >
                        <SelectTrigger
                            id={`${formId}-service`}
                            ref={serviceTriggerReference}
                            title="Select a Redseal service"
                            aria-required="true"
                            aria-invalid={hasServiceError}
                            aria-describedby={hasServiceError ? `${formId}-service-error` : undefined}
                        >
                            <SelectValue placeholder="Choose a service" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                contactServiceOptions.map(service => (
                                    <SelectItem
                                        key={service}
                                        value={service}
                                    >
                                        {service}
                                    </SelectItem>
                                ))
                            }
                        </SelectContent>
                    </Select>
                    {
                        hasServiceError &&
                        (
                            <p
                                id={`${formId}-service-error`}
                                role="alert"
                                className="text-sm text-red-700"
                            >
                                Choose a service to continue.
                            </p>
                        )
                    }
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                    <label
                        htmlFor={`${formId}-message`}
                        className="block text-sm font-semibold text-neutral-800"
                    >
                        Message
                    </label>
                    <Textarea
                        id={`${formId}-message`}
                        name="message"
                        title="Enter your enquiry"
                        placeholder="Tell us about your team, training needs, or preferred dates."
                        rows={4}
                        required
                    />
                </div>
                <div className="mt-1 flex flex-wrap gap-3 sm:col-span-2">
                    <Button
                        type="submit"
                        title="Open your enquiry in WhatsApp"
                    >
                        <WhatsAppIcon />
                        Continue to WhatsApp
                    </Button>
                    {FORMSPREE_FORM_ID && (
                        <Button
                            type="submit"
                            value="email"
                            title="Send this enquiry to Redseal by email through Formspree"
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:border-red-500 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600 disabled:opacity-50"
                        >
                            <Mail className="size-5" />
                            {isSending ? "Sending…" : "Send by email"}
                        </Button>
                    )}
                </div>
            </fieldset>
            {emailMessages[emailStatus] && (
                <p
                    role="status"
                    className={`mt-3 text-sm ${emailStatus === "sent" ? "text-emerald-700" : "text-red-700"}`}
                >
                    {emailMessages[emailStatus]}
                </p>
            )}
        </form>
    );
}

export default ContactForm;
