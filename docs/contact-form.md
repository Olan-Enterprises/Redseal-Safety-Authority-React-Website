# Optional email enquiries

Home and Contact share one enquiry form. The default **Continue to WhatsApp** action opens a draft in WhatsApp for review. This action sends nothing to Formspree.

To add **Send by email**, create a form in [Formspree](https://formspree.io/) and verify Redseal’s destination inbox. Set `VITE_FORMSPREE_FORM_ID` in `.env.local` or the build environment to the public identifier after `/f/` in the endpoint. Leave out the URL and any account secrets. Restart Vite or rebuild the static site.

The email action submits the customer’s first name, surname, phone, email, selected service and message to Formspree. The form clears only after Formspree accepts the submission. Check the Formspree dashboard before resending an enquiry if the connection times out. [Rate limits](https://help.formspree.io/articles/form-and-project-settings/system-limits) may temporarily delay submissions.

Checkout uses the separate [EmailJS booking workflow](booking-email.md). Formspree receives no cart or payment details.
