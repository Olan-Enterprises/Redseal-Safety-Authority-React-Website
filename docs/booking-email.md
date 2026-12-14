# Booking email setup

Checkout works without a service key. A customer can open a draft in their email app, copy the request or print it. The website keeps the cart and asks the customer to send the request themselves. Long messages use the copy option to avoid truncation.

## Enable EmailJS

1. Connect a Redseal sending account in [EmailJS](https://www.emailjs.com/docs/user-guide/connecting-email-services/). Use a verified sender address and the name Redseal Safety Authority.
2. Create the staff template in the HTML editor using the example below. Set **To** to a fixed Redseal mailbox and **Reply To** to `{{email}}`. Set **Subject** to `Training request | {{bookingReference}}`.
3. Create the customer template with **To** set to `{{email}}`, **Reply To** set to a monitored Redseal mailbox, and **Subject** set to `Redseal training request | {{bookingReference}}`. Link it to the staff template under **Auto-Reply**. [Linked replies](https://www.emailjs.com/docs/user-guide/auto-reply/) use a second request per checkout. Monitor both records in Email History and retain the staff emails as booking records.
4. Copy `.env.example` to `.env.local` or set the public values in the build environment. Fill in `VITE_EMAILJS_PUBLIC_KEY`, `VITE_EMAILJS_SERVICE_ID` and `VITE_EMAILJS_BOOKING_TEMPLATE_ID` (the **staff** template ID). Restart Vite or rebuild the static site. Keep credentials, private keys and payment secrets out of all `VITE_` values.
5. To protect the form against automated submissions, register a Google reCAPTCHA v2 checkbox for the deployment domains. Put the public key in `VITE_RECAPTCHA_SITE_KEY` and [enable verification](https://www.emailjs.com/docs/user-guide/adding-captcha-verification/) with its secret on the staff template in EmailJS. Configure both together. Restrict sending domains in EmailJS if the account plan supports it.
6. Test both inboxes with a controlled address, a Redseal venue and a customer venue. Check the same reference appears on both messages. If delivery is uncertain, check Email History and search the mailbox for that reference before resending.

### Staff template

```html
<div style="font:15px/1.5 Arial,sans-serif;color:#171717;max-width:620px;margin:auto">
    <p style="font-weight:bold;color:#dc2626">REDSEAL SAFETY AUTHORITY</p>
    <h2>Training request {{bookingReference}}</h2>
    <p>{{firstName}} {{surname}}<br>{{email}}<br>{{phone}}</p>
    {{#companyName}}<p>Company · {{companyName}}</p>{{/companyName}}
    {{#registrationNumber}}<p>Registration · {{registrationNumber}}</p>{{/registrationNumber}}
    {{#vatNumber}}<p>VAT · {{vatNumber}}</p>{{/vatNumber}}
    {{#purchaseOrder}}<p>Purchase order · {{purchaseOrder}}</p>{{/purchaseOrder}}
    {{#billingAddress}}<p>Billing address · {{billingAddress}}</p>{{/billingAddress}}
    {{#message}}<p>Notes · {{message}}</p>{{/message}}
    {{#courses}}
        <div style="border-top:1px solid #ddd;padding:14px 0">
            <strong>{{title}}</strong><br>
            {{date}} · {{duration}} · {{venue}}<br>
            {{#address}}{{address}}<br>{{/address}}
            {{trainees}} × {{price}} = {{subtotal}}<br>
            Travel · {{travel}}
        </div>
    {{/courses}}
    <p>Training · {{trainingSubtotal}}<br>Travel · {{travelTotal}}</p>
    <strong>{{totalLabel}} · {{total}}</strong>
    <p>Verify dates, headcounts, course prices and journeys before creating a PayFast payment request. Use the booking reference for reconciliation.</p>
</div>
```

### Customer template

```html
<div style="font:15px/1.5 Arial,sans-serif;color:#171717;max-width:620px;margin:auto">
    <p style="font-weight:bold;color:#dc2626">REDSEAL SAFETY AUTHORITY</p>
    <h2>We’ve received your training request</h2>
    <p>Please keep reference <strong>{{bookingReference}}</strong> for your records.</p>
    {{#courses}}
        <div style="border-top:1px solid #ddd;padding:14px 0">
            <strong>{{title}}</strong><br>
            {{date}} · {{duration}} · {{venue}}<br>
            {{trainees}} × {{price}} = {{subtotal}}<br>
            Travel · {{travel}}
        </div>
    {{/courses}}
    <p>Training · {{trainingSubtotal}}<br>Travel · {{travelTotal}}</p>
    <strong>{{totalLabel}} · {{total}}</strong>
    <p>Your dates and price are provisional. We’ll check availability and travel costs before emailing you a secure PayFast link. Please reply to this email with any questions.</p>
</div>
```

## Payment handoff

All values arrive from the browser and are estimates. Check the course catalogue, attendance, address and travel quote independently. After confirming availability, use [PayFast Payment Request](https://support.payfast.help/portal/en/kb/articles/navigate-your-payfast-dashboard-20-9-2022) to request the verified amount. Confirm the payment in PayFast against the reference before confirming the dates with the customer. EmailJS submission alone never reserves a date or verifies payment.
