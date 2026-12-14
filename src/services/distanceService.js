import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

import companyDetails from "../data/companyDetails.json" with { type: "json" };
import bookingSettings from "../data/bookingSettings.json" with { type: "json" };

const GOOGLE_MAPS_API_KEY = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY?.trim();
const TIMEOUT_MILLISECONDS = 12000;
const VENUE_TYPES = new Set(["street_address", "premise", "subpremise", "establishment", "point_of_interest"]);

const { travel } = bookingSettings;
const { headquartersAddress, headquartersCoordinates } = companyDetails;
const hasDistanceService = Boolean(GOOGLE_MAPS_API_KEY);
let configured = false;

function calculateTravelCost(distance) {
    // Prices a single journey under the published site settings, or defers pricing to Redseal.
    // Parameters: distance (number | null) - One-way driving distance in kilometres.
    // Returns: The estimate in rand, or null when a manual quote is needed.
    // Example return: 650.

    const { ratePerKilometre, includedRadiusKilometres, returnJourney, maximumDistanceKilometres } = travel;

    if(!Number.isFinite(distance) || distance < 0) return null;
    if(!Number.isFinite(includedRadiusKilometres) || includedRadiusKilometres < 0) return null;
    if(distance <= includedRadiusKilometres) return 0;
    if(!Number.isFinite(ratePerKilometre) || ratePerKilometre <= 0) return null;
    if(maximumDistanceKilometres !== null && distance > maximumDistanceKilometres) return null;

    const journeyMultiplier = returnJourney ? 2 : 1;
    const costInCents = Math.round(distance * journeyMultiplier * ratePerKilometre * 100);

    return costInCents / 100;
}

function loadGoogleLibrary(name) {
    // Configures the browser loader once, only when a booking needs a location.
    // Parameters: name (library name). Returns a promise, e.g. Promise<PlacesLibrary>.

    if(!hasDistanceService) throw new Error("Address service unavailable.");

    if(!configured) {
        setOptions({
            key: GOOGLE_MAPS_API_KEY,
            region: "ZA",
            language: "en",
            v: "weekly"
        });

        configured = true;
    }

    return importLibrary(name);
}

async function waitForGoogle(request, signal) {
    // Stops waiting for a Google promise on timeout or cancellation. The SDK cannot abort an issued request.
    // Parameters: request (promise), signal (optional AbortSignal). Returns the result, e.g. { routes: [...] }.

    const timeout = AbortSignal.timeout(TIMEOUT_MILLISECONDS);
    const cancellation = signal ? AbortSignal.any([signal, timeout]) : timeout;
    let cancel;

    const interrupted = new Promise((resolve, reject) => {
        // Registers rejection on cancellation. Takes promise handlers and returns undefined.

        cancel = () => {
            // Rejects the pending wait. No parameters, returns undefined.

            reject(cancellation.reason);
        };

        cancellation.addEventListener("abort", cancel);
        if(cancellation.aborted) cancel();
    });

    try {
        return await Promise.race([request, interrupted]);
    }
    finally {
        cancellation.removeEventListener("abort", cancel);
    }
}

function isVenue(location) {
    // Distinguishes buildings and named venues from street, suburb and town centres.
    // Parameters: location (prediction or geocoder result). Returns a boolean, e.g. false for a city.

    for(const type of location?.types ?? []) {
        if(VENUE_TYPES.has(type)) return true;
    }

    return false;
}

function createGoogleMapsClient(loadLibrary = loadGoogleLibrary, coordinates = headquartersCoordinates) {
    // Shares the headquarters lookup across bookings without retaining customer locations.
    // Parameters: loadLibrary (SDK importer), coordinates (optional verified HQ). Returns e.g. { suggestAddresses, getDrivingRoute }.

    const latitude = coordinates?.latitude;
    const longitude = coordinates?.longitude;
    const verified = Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
        Number.isFinite(longitude) && Math.abs(longitude) <= 180;
    let origin = verified ? {
        lat: latitude,
        lng: longitude
    } : null;

    const suggestAddresses = async (text, session, signal) => {
        // Searches South Africa using one billing token for the current editing session.
        // Parameters: text (input), session (mutable token holder), signal (AbortSignal). Returns e.g. Promise<PlacePrediction[]>.

        const input = text.trim();

        if(input.length < 3) return [];

        signal?.throwIfAborted();

        const { AutocompleteSessionToken, AutocompleteSuggestion } = await waitForGoogle(loadLibrary("places"), signal);

        signal?.throwIfAborted();
        session.token ??= new AutocompleteSessionToken();

        const { suggestions } = await waitForGoogle(AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input,
            includedRegionCodes: ["za"],
            sessionToken: session.token
        }), signal);
        const predictions = [];

        for(const { placePrediction } of suggestions) {
            const label = placePrediction?.text?.text;

            if(label && label.length >= 5 && label.length <= 240) predictions.push(placePrediction);
        }

        return predictions;
    };

    const geocode = async (address, signal) => {
        // Resolves a manually entered address or HQ, rejecting ambiguous and partial matches.
        // Parameters: address (string), signal (AbortSignal). Returns e.g. Promise<{ location, formattedAddress }>.

        const { Geocoder } = await waitForGoogle(loadLibrary("geocoding"), signal);
        const geocoder = new Geocoder();
        const { results } = await waitForGoogle(geocoder.geocode({
            address,
            componentRestrictions: {
                country: "ZA"
            }
        }), signal);
        const [match] = results;

        if(results.length !== 1 || match.partial_match || !isVenue(match) || !match.geometry?.location) {
            throw new Error("No precise venue found.");
        }

        return {
            location: match.geometry.location,
            formattedAddress: match.formatted_address
        };
    };

    const getDrivingRoute = async (address, prediction, signal) => {
        // Resolves a selected place or typed address, then requests only driving distance and time.
        // Parameters: address (string), prediction (optional PlacePrediction), signal (AbortSignal).
        // Returns a promise for one-way travel, e.g. { distance: 65, minutes: 48, destination: "..." }.

        signal?.throwIfAborted();

        let destination;

        if(prediction) {
            if(!isVenue(prediction) || prediction.text.text !== address) throw new Error("Select a precise venue.");

            destination = prediction.toPlace();

            await waitForGoogle(destination.fetchFields({
                fields: ["location", "formattedAddress"]
            }), signal);
        }
        else destination = await geocode(address, signal);

        if(!destination.location) throw new Error("Missing venue coordinates.");

        origin ??= (await geocode(headquartersAddress, signal)).location;

        const { Route } = await waitForGoogle(loadLibrary("routes"), signal);
        const { routes } = await waitForGoogle(Route.computeRoutes({
            origin,
            destination: destination.location,
            travelMode: "DRIVING",
            routingPreference: "TRAFFIC_UNAWARE",
            fields: ["distanceMeters", "durationMillis"]
        }), signal);
        const { distanceMeters, durationMillis } = routes[0] ?? {};

        if(!Number.isFinite(distanceMeters) || distanceMeters < 0) throw new Error("No driving route found.");

        return {
            distance: distanceMeters / 1000,
            minutes: Number.isFinite(durationMillis) && durationMillis >= 0 ? Math.ceil(durationMillis / 60000) : null,
            destination: destination.formattedAddress
        };
    };

    return {
        suggestAddresses,
        getDrivingRoute
    };
}

const { suggestAddresses, getDrivingRoute } = createGoogleMapsClient();

export { isVenue, hasDistanceService, calculateTravelCost, suggestAddresses, getDrivingRoute, createGoogleMapsClient };
