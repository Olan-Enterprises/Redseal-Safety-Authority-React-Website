import test from "node:test";
import assert from "node:assert/strict";

import { isVenue, createGoogleMapsClient } from "../src/services/distanceService.js";
import companyDetails from "../src/data/companyDetails.json" with { type: "json" };

const coordinates = {
    latitude: -29.81,
    longitude: 30.92
};
const headquarters = {
    lat: coordinates.latitude,
    lng: coordinates.longitude
};
const venue = {
    lat: -29.8,
    lng: 31.12
};
const address = "15 Sample Road, Durban";
const route = {
    distanceMeters: 65432,
    durationMillis: 2401000
};
const street = {
    types: ["route"],
    text: {
        text: "Sample Road, Durban"
    }
};

function mockGoogle(context, origin = coordinates) {
    // Provides browser library fixtures without network calls. Takes a test context and optional HQ.
    // Returns a client and recorded requests, e.g. { client, autocomplete, ... }.

    const details = context.mock.fn();
    const place = {
        location: venue,
        formattedAddress: address,
        fetchFields: details
    };
    const prediction = {
        placeId: "venue",
        text: {
            text: address
        },
        types: ["establishment", "point_of_interest"],
        toPlace: () => {
            // Returns the place for the selected prediction. No parameters, e.g. { location, fetchFields }.

            return place;
        }
    };
    const autocomplete = context.mock.fn(async () => {
        // Returns a prediction list for any request, e.g. Promise<{ suggestions: [...] }>.

        return {
            suggestions: [
                { placePrediction: street },
                { placePrediction: prediction },
                { placePrediction: null }
            ]
        };
    });
    const geocode = context.mock.fn(async request => {
        // Resolves the request address to HQ or the sample venue, e.g. Promise<{ results: [...] }>.

        return {
            results: [{
                types: ["street_address"],
                formatted_address: request.address,
                geometry: {
                    location: request.address === companyDetails.headquartersAddress ? headquarters : venue
                }
            }]
        };
    });
    const computeRoutes = context.mock.fn(async () => {
        // Returns one route for any request, e.g. Promise<{ routes: [route] }>.

        return { routes: [route] };
    });
    const libraries = {
        places: {
            AutocompleteSessionToken: class {},
            AutocompleteSuggestion: {
                fetchAutocompleteSuggestions: autocomplete
            }
        },
        geocoding: {
            Geocoder: class {
                geocode = geocode;
            }
        },
        routes: {
            Route: { computeRoutes }
        }
    };
    const loadLibrary = context.mock.fn(async name => {
        // Loads a named Google library fixture, e.g. Promise<{ Route }> for routes.

        return libraries[name];
    });

    return {
        client: createGoogleMapsClient(loadLibrary, origin),
        loadLibrary,
        prediction,
        autocomplete,
        details,
        geocode,
        computeRoutes
    };
}

test("Autocomplete searches South Africa, retains broad matches and groups requests by session", async context => {
    // Checks token reuse and the minimum input length. Takes a test context and returns Promise<undefined>.

    const { client, loadLibrary, prediction, autocomplete } = mockGoogle(context);
    const session = {};

    assert.deepEqual(await client.suggestAddresses(" ab ", session), []);
    assert.equal(loadLibrary.mock.callCount(), 0);
    assert.deepEqual(await client.suggestAddresses(" 15 Sam ", session), [street, prediction]);
    await client.suggestAddresses(address, session);
    await client.suggestAddresses("Durban", {});

    const [first, second, third] = autocomplete.mock.calls;

    assert.equal(first.arguments[0].input, "15 Sam");
    assert.deepEqual(first.arguments[0].includedRegionCodes, ["za"]);
    assert.ok(first.arguments[0].sessionToken);
    assert.equal(first.arguments[0].sessionToken, second.arguments[0].sessionToken);
    assert.notEqual(first.arguments[0].sessionToken, third.arguments[0].sessionToken);
    assert.equal(isVenue(street), false);
    assert.equal(isVenue({ types: ["locality", "political"] }), false);
    assert.equal(isVenue(prediction), true);
    await assert.rejects(client.getDrivingRoute(street.text.text, street), /precise/);
});

test("Selected places use Essentials fields and route from verified coordinates", async context => {
    // Checks the exact SDK requests and unit conversions. Takes a test context and returns Promise<undefined>.

    const { client, prediction, details, geocode, computeRoutes } = mockGoogle(context);

    assert.deepEqual(await client.getDrivingRoute(address, prediction), {
        distance: 65.432,
        minutes: 41,
        destination: address
    });
    assert.deepEqual(details.mock.calls[0].arguments[0].fields, ["location", "formattedAddress"]);
    assert.equal(geocode.mock.callCount(), 0);
    assert.deepEqual(computeRoutes.mock.calls[0].arguments[0], {
        origin: headquarters,
        destination: venue,
        travelMode: "DRIVING",
        routingPreference: "TRAFFIC_UNAWARE",
        fields: ["distanceMeters", "durationMillis"]
    });
});

test("Manual addresses and HQ use South African geocoding and reuse the resolved origin", async context => {
    // Checks the two geocoding paths. Takes a test context and returns Promise<undefined>.

    const { client, geocode, prediction, computeRoutes } = mockGoogle(context, null);

    await client.getDrivingRoute(address);
    await client.getDrivingRoute(address, prediction);

    assert.equal(geocode.mock.callCount(), 2);
    assert.deepEqual(geocode.mock.calls[0].arguments[0], {
        address,
        componentRestrictions: { country: "ZA" }
    });
    assert.equal(geocode.mock.calls[1].arguments[0].address, companyDetails.headquartersAddress);
    assert.equal(computeRoutes.mock.calls[0].arguments[0].origin, headquarters);
});

test("Uncertain geocodes and missing routes never become free journeys", async context => {
    // Rejects ambiguous results and malformed distances. Takes a test context and returns Promise<undefined>.

    const { client, geocode, prediction, computeRoutes } = mockGoogle(context);
    const match = {
        types: ["street_address"],
        geometry: { location: venue }
    };
    const partial = {
        ...match,
        partial_match: true
    };

    for(const results of [[], [partial], [match, match], [street]]) {
        geocode.mock.mockImplementationOnce(async () => {
            // Returns the current test case without parameters, e.g. Promise<{ results: [] }>.

            return { results };
        });

        await assert.rejects(client.getDrivingRoute(address), /precise/);
    }

    assert.equal(computeRoutes.mock.callCount(), 0);

    for(const routes of [[], [{ distanceMeters: -1 }], [{}]]) {
        computeRoutes.mock.mockImplementationOnce(async () => {
            // Returns the invalid route case without parameters, e.g. Promise<{ routes: [] }>.

            return { routes };
        });

        await assert.rejects(client.getDrivingRoute(address, prediction), /No driving route/);
    }
});

test("Missing configuration and cancelled requests stop before routing", async context => {
    // Checks cancellation before loading and during details lookup. Takes a test context and returns Promise<undefined>.

    const { client, loadLibrary, prediction, details, computeRoutes } = mockGoogle(context);
    const controller = new AbortController();

    await assert.rejects(createGoogleMapsClient().suggestAddresses("Durban", {}), /unavailable/);
    await assert.rejects(client.suggestAddresses("Durban", {}, AbortSignal.abort()), { name: "AbortError" });
    assert.equal(loadLibrary.mock.callCount(), 0);

    details.mock.mockImplementationOnce(async () => {
        // Simulates a delayed place lookup. No parameters, returns a pending promise.

        return new Promise(() => {
            // Leaves the lookup unresolved until cancellation. No parameters, returns undefined.
        });
    });

    const pending = client.getDrivingRoute(address, prediction, controller.signal);

    controller.abort();

    await assert.rejects(pending, { name: "AbortError" });
    assert.equal(computeRoutes.mock.callCount(), 0);
});
