# Static training bookings

Run `npm run dev` and open [Bookings](http://localhost:5186/bookings). Use this address consistently because browser caches and test carts are separate for each origin. Run `npm test` for the pricing and storage checks, then `npm run build` to generate `dist`. On the static host, serve existing assets normally and rewrite application routes to `/index.html` with status 200. Check direct visits and refreshes on `/bookings`, `/cart`, `/checkout` and `/booking/confirmation`. Serve the site over HTTPS.

## Before launch

- Check the new descriptions in `src/data/trainingCourses.json` against Redseal’s course material. Prices are in rand per person, taken from the March 2026 PDF. The site adds no separate tax.
- Confirm the headquarters and contact details in `src/data/companyDetails.json`. Set `trainingAddress` if Redseal wants to publish the training facility address. The booking panel asks customers to await confirmation until this is supplied.
- Review dates, trainee limits and the travel settings in `src/data/bookingSettings.json`. Dates are requested start dates in South African time. Use `minimumNoticeDays` for calendar days of notice, `allowWeekendStarts` for weekend requests and `unavailableDates` for blocked dates in YYYY-MM-DD format. Redseal confirms instructor availability, the end date and additional trips for multi-day courses.
- Copy `.env.example` to `.env.local` for development. Supply only the corresponding public settings to the production build. Restart Vite or rebuild after changes.
- Set up [EmailJS notifications and the PayFast handoff](booking-email.md). Without EmailJS, checkout prepares a draft to send to Redseal from the customer's email app and keeps the cart. [Formspree for general enquiries](contact-form.md) is independent.

## Travel

The supplied price list includes travel in Durban (031) and requires agreement on charges elsewhere. Redseal has supplied neither a radius nor a per-kilometre rate. The default configuration requests an on-site quote and excludes pending charges from the estimate. A phone area code does not establish a driving radius.

### Google Maps setup

Follow the [Google Maps configuration and deployment guide](google-maps.md) for the four APIs, website restrictions, local and production keys, and verification steps. Set `VITE_GOOGLE_MAPS_API_KEY` at build time. Without a key, customers can still enter their address and request a quote.

Only the current page keeps Google driving estimates. After a reload, edit the booking to recheck the route. Saved selections, emails and receipts exclude route distances and durations.

### Pricing

If Redseal approves distance-based pricing, set both `travel.includedRadiusKilometres` and `travel.ratePerKilometre`. A radius of zero makes every positive distance chargeable. For an eligible journey beyond the radius, the estimate covers the full driving distance multiplied by the rate and doubled when `returnJourney` is true. The system rounds to cents. Set `maximumDistanceKilometres` to send longer trips for review. Check that Services and the public PDF reflect the approved policy.

The cart counts a trip once for matching start dates and address text, ignoring case and repeated spaces. A single trip is estimated for the start of each course. Staff should verify the destination, duration, shared journeys and final amount before requesting payment.

## Data and recovery

Course selections expire seven days after the last edit. The browser stores precise venue addresses separately in session storage. A new tab may need the customer to re-enter a venue. The checkout keeps personal details in memory. Cart data is editable in the browser, so staff must check prices and availability independently.

Successful EmailJS submission clears the cart and displays a printable reference. The receipt omits contact details and customer addresses from browser history. On uncertain delivery, check the reference in the Redseal mailbox or EmailJS history before re-sending. There is no server-side booking lookup, date reservation or automatic payment verification.
