# Google Maps setup for Redseal bookings

Redseal uses the [Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/load-maps-js-api) from the static Vite site. The browser loads Google’s SDK on the first eligible address search or distance check. No application server, service account, OAuth client or map ID is required. The existing Home and Contact maps and reCAPTCHA setup are independent.

## 1. Create a project and enable billing

1. Sign in to [Google Cloud Console](https://console.cloud.google.com/) with a Redseal-controlled account. In the project selector, choose **New project**, name it **Redseal Website**, select the appropriate organisation if prompted, and click **Create**. Select that project when creation finishes. An existing Redseal project also works.
2. Open [Billing](https://console.cloud.google.com/billing). Link the selected project to an active billing account. If needed, choose **Create account** and complete the country, payment profile and payment method steps. Confirm that the website project appears under the linked projects.
3. In [APIs & Services → Library](https://console.cloud.google.com/apis/library), search for each of the following names, open it and click **Enable**. If it already shows **Manage**, it is enabled. Check that the same project is selected each time.

| API | Used for |
| --- | --- |
| [Maps JavaScript API](https://console.cloud.google.com/apis/library/maps-backend.googleapis.com) | Loads the browser libraries |
| [Places API (New)](https://console.cloud.google.com/apis/library/places.googleapis.com) | South African address and business predictions and selected place details |
| [Routes API](https://console.cloud.google.com/apis/library/routes.googleapis.com) | Driving distance and time without traffic |
| [Geocoding API](https://console.cloud.google.com/apis/library/geocoding-backend.googleapis.com) | Manually entered venues and the headquarters address when coordinates are absent |

The legacy Places API, Directions API and Distance Matrix API are unnecessary. The implementation follows Google’s [Places setup](https://developers.google.com/maps/documentation/javascript/places-migration-overview), [Routes setup](https://developers.google.com/maps/documentation/javascript/routes/start) and [Geocoding setup](https://developers.google.com/maps/documentation/javascript/geocoding).

## 2. Create restricted browser keys

One key covers all four APIs. Separate keys let you revoke local access independently of production.

1. Open [Google Maps Platform → Keys & Credentials](https://console.cloud.google.com/google/maps-apis/credentials). Choose **Create credentials → API key**. If Google created a key during setup, you can edit that key instead. Name the development key **Redseal Maps Development**.
2. Under **Application restrictions**, choose **Websites** (HTTP referrers). Add the local origins you actually use, one per entry. If this option appears only after creation, open the key to edit it immediately.

   ```text
   http://localhost:5186/*
   http://127.0.0.1:5186/*
   ```

   Redseal uses a dedicated development port. If you previously allowed only port 5173, update the development key to allow port 5186. For local Vite preview, also allow the corresponding origin on port 4173. Avoid restrictions scoped only to the bookings path because browsers often send only the origin.
3. Under **API restrictions**, choose **Restrict key**, then select exactly the four APIs above. Click **Save**. Enabling an API and permitting it on a key are separate steps.
4. Repeat for **Redseal Maps Production**. Replace the examples below with the actual HTTPS domains serving the application. Include both hostnames only if both serve the site. Exclude development origins and shared hosting wildcards.

   ```text
   https://example.com/*
   https://www.example.com/*
   ```

5. Use **Show key** to copy each key to its own build environment. Browser keys are visible in the compiled JavaScript. Apply both restrictions before testing. Keep secret credentials, service account files and payment secrets out of Vite.

See [Google’s key setup](https://developers.google.com/maps/documentation/javascript/get-api-key) and [security guidance](https://developers.google.com/maps/api-security-best-practices).

## 3. Configure local development

The loader is in package.json and the lockfile. On a fresh checkout run `npm ci`. Create or edit `.env.development.local` beside `package.json` and add this single setting, replacing the example with the development key.

```dotenv
VITE_GOOGLE_MAPS_API_KEY=replace_with_your_development_key
```

Keep the other email, contact and CAPTCHA settings intact. Existing `.env` files can stay in place. Remove the obsolete `VITE_GEOAPIFY_API_KEY` setting when retiring the old deployment. Avoid copying the whole example file over an existing configuration because blank values can override other settings.

Restart the development server after changing a key.

```sh
npm run dev
```

Open [the booking panel](http://localhost:5186/bookings?course=she-representative). Use the same hostname you authorised in Google Cloud.

## 4. Verify the origin and test the booking

1. Confirm the dispatch location in `src/data/companyDetails.json`. With `headquartersCoordinates` set to `null`, the first route resolves **1 Mottramdale Road, Westwood, Westville, 3629** and reuses the point in memory until the page reloads. If Google returns an ambiguous or partial match, the estimate is unavailable.
2. To skip that lookup, independently verify the actual vehicle entrance and replace `null` with an object containing numeric `latitude` and `longitude` properties. Enter latitude first. South African latitudes are negative and longitudes positive. Clear or update both coordinates whenever HQ moves. Restart or rebuild and compare with a known journey.
3. Select a valid training date and **Your premises**. Type at least three characters, then pause for 400 ms. Look for South African suggestions. A street, suburb or city can be refined. Choose a numbered address or business with the mouse or arrow keys and Enter.
4. Check the matched venue, kilometres from HQ, approximate minutes and return distance. The return distance doubles the one-way estimate. Confirm the address before adding the course. For a second test, type a complete street address, dismiss suggestions with Escape, then choose **Check distance**.
5. Edit an address to confirm the old estimate clears. Try an incomplete address and check that you can still request a quote. An absent key leaves manual entry available. Quota, network, geocoding and routing failures also fall back to a quote.
6. Add the course to the cart. The current view shows the estimate. After a full reload edit the course and recheck distance if needed. Course selections and the customer-confirmed address follow the existing cart and tab lifetimes. Route distances and durations stay in memory and are omitted from saved carts, emails and receipts.
7. Travel remains **To be confirmed** under the current [pricing settings](bookings.md#pricing), even when the distance is available. Keep the rates unset until Redseal approves them.

## 5. Control usage and prepare for launch

- In **Billing → Budgets & alerts**, create a monthly budget scoped to the project and check who receives notifications. Alerts do not stop spending. In **APIs & Services → Enabled APIs & services**, open each relevant service and use **Quotas & System Limits** to adjust the available limits. Check the [cost controls](https://developers.google.com/maps/billing-and-pricing/manage-costs) and [pricing list](https://developers.google.com/maps/billing-and-pricing/pricing). Keys in the same project share project quotas.
- Autocomplete can issue multiple requests per search. [Session tokens](https://developers.google.com/maps/documentation/places/web-service/session-pricing) group predictions and the first Place Details lookup. Abandoned searches can still be billable. Manual addresses and the automatic HQ lookup also use Geocoding.
- Before launch, publish accessible site Terms of Use and a Privacy Policy covering Google Maps and incorporating Google's applicable terms and privacy policy. Explain that address queries, selected places and journey endpoints are sent to Google. Keep the attribution and Google policy links visible. Review [Google’s JavaScript API policies](https://developers.google.com/maps/documentation/javascript/policies). The links in the address field point to Google’s documents and do not replace Redseal's own notices.

## 6. Build and deploy

Set `VITE_GOOGLE_MAPS_API_KEY` to the production key in the static host’s **build environment**. For a manual production build, instead add the same variable with the production key to the ignored `.env.production.local` file. Run these commands in the project root.

```sh
npm test
npm run build
```

Deploy the contents of `dist/` over HTTPS and preserve the fallback to `index.html` for application routes. Never upload environment files. Vite reads settings at build time, so changes require rebuilding and redeploying. A preview serves whichever key was built into the bundle. Use a development-mode build for a local preview with a development key. Repeat both address checks on the real domain, review Google Cloud usage, then retire the old Geoapify key if no other clients depend on it.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| No suggestions or Check distance button | Check the variable name and build mode, restart Vite or rebuild the site, then choose Your premises. |
| RefererNotAllowedMapError | Compare the exact protocol, host and port with the key's allowed websites. Check that the site sends a referrer to Google. |
| InvalidKeyMapError or BillingNotEnabledMapError | Verify the copied key and the associated project's billing link. |
| ApiNotActivatedMapError or REQUEST_DENIED | Check both the enabled services and key allowlist. Confirm Places API (New) is enabled. Allow a few minutes for changes to propagate. |
| Suggestions appear but routes fail | Check Routes and Geocoding access, HQ precision, destination precision and quotas. Test a different known street address. |
| Works locally but fails after deployment | Check the production build variable and authorised HTTPS hostname, then rebuild. Check browser extensions and hosting content security policy if requests are blocked. |

See [Google Maps JavaScript error messages](https://developers.google.com/maps/documentation/javascript/error-messages). Keep keys and customer addresses out of shared screenshots and logs.
