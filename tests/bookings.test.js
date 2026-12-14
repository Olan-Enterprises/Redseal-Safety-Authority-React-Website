import test from "node:test";
import assert from "node:assert/strict";

import { calculateTravelCost } from "../src/services/distanceService.js";
import { CART_KEY, readCart, saveCart } from "../src/services/cartStorage.js";
import { calculateCart, isCartItem, isAvailableDate } from "../src/utilities/bookingCalculations.js";

import bookingSettings from "../src/data/bookingSettings.json" with { type: "json" };
import trainingCourses from "../src/data/trainingCourses.json" with { type: "json" };

const firstAid = {
    id: "first",
    courseId: "first-aid-level-01",
    date: "2099-06-04",
    venue: "redseal",
    trainees: 10
};
const heights = {
    id: "second",
    courseId: "work-at-heights",
    date: "2099-06-05",
    venue: "customer",
    addressKey: "venue",
    address: "1 Sample Road, Westville",
    distance: 65,
    trainees: 5
};

test("Every 2026 course has an independent identity and complete booking details", () => {
    // Checks the catalogue for incomplete or duplicate records. No parameters, returns undefined.

    assert.equal(trainingCourses.length, 21);
    assert.equal(new Set(trainingCourses.map(course => course.id)).size, trainingCourses.length);

    for(const course of trainingCourses) {
        assert.ok(course.id && course.title && course.duration && course.description);
        assert.ok(Number.isFinite(course.price) && course.price > 0);
    }
});

test("Course prices come from the catalogue and a pending quote is explicit", () => {
    // Checks mixed venues with a missing distance. No parameters, returns undefined.

    const cart = calculateCart([firstAid, {
        ...heights,
        price: 1,
        distance: null,
        travelCost: 0
    }]);

    assert.equal(cart.isValid, true);
    assert.equal(cart.trainingSubtotal, 13000);
    assert.equal(cart.hasPendingTravel, true);
    assert.equal(cart.items[1].travelCost, null);
    assert.equal(cart.total, 13000);
});

test("Return journeys are priced once per matching venue and start date", context => {
    // Checks configured examples with temporary settings. Takes the test context and returns undefined.

    const original = bookingSettings.travel;
    const snapshot = { ...original };

    context.after(() => Object.assign(original, snapshot));
    Object.assign(original, {
        includedRadiusKilometres: 20,
        maximumDistanceKilometres: 100,
        ratePerKilometre: 5,
        returnJourney: true
    });

    const repeated = {
        ...heights,
        id: "third",
        address: "1 SAMPLE Road,  Westville"
    };
    const cart = calculateCart([firstAid, heights, repeated]);

    assert.equal(calculateTravelCost(20), 0);
    assert.equal(calculateTravelCost(101), null);
    assert.equal(calculateTravelCost(21.451), 214.51);
    assert.equal(cart.travelTotal, 650);
    assert.equal(cart.total, 17150);
    assert.equal(cart.hasPendingTravel, false);
    assert.equal(cart.items[2].sharedTravel, true);
    assert.equal(calculateCart([heights, {
        ...repeated,
        date: "2099-06-06"
    }]).travelTotal, 1300);
    assert.equal(calculateCart([repeated]).travelTotal, 650);
});

test("Missing venues, past dates and corrupt cart entries cannot proceed", () => {
    // Verifies rejection of incomplete and stale selections. No parameters, returns undefined.

    assert.equal(calculateCart([]).isValid, false);
    assert.equal(calculateCart([{
        ...firstAid,
        date: "2000-01-01"
    }]).isValid, false);
    assert.equal(calculateCart([{
        ...heights,
        address: ""
    }]).isValid, false);
    assert.equal(isCartItem({
        ...firstAid,
        date: "2099-02-31"
    }), false);
    assert.equal(isCartItem({
        ...heights,
        trainees: 1.5
    }), false);
});

test("Storage keeps addresses in the tab and expires the cart", context => {
    // Simulates local and tab storage. Takes the test context and returns undefined.

    const storage = () => {
        // Builds an isolated storage object. No parameters, returns a mock with getItem and setItem.

        const entries = new Map();

        return {
            getItem: key => entries.get(key) ?? null,
            setItem: entries.set.bind(entries),
            removeItem: entries.delete.bind(entries)
        };
    };

    for(const name of ["localStorage", "sessionStorage"]) {
        const previous = Object.getOwnPropertyDescriptor(globalThis, name);

        Object.defineProperty(globalThis, name, {
            configurable: true,
            value: storage()
        });
        context.after(() => {
            // Restores the original global property. No parameters, returns undefined.

            if(previous) Object.defineProperty(globalThis, name, previous);
            else delete globalThis[name];
        });
    }

    assert.equal(saveCart([firstAid, heights]), true);
    assert.ok(!localStorage.getItem(CART_KEY).includes(heights.address));
    assert.equal(readCart()[1].address, heights.address);
    assert.equal(readCart()[1].distance, null);
    assert.ok(!localStorage.getItem(CART_KEY).includes("distance"));
    assert.ok(!localStorage.getItem(CART_KEY).includes("travelMinutes"));

    const previousCart = JSON.parse(localStorage.getItem(CART_KEY));

    previousCart.items[1].distance = 65;
    previousCart.items[1].travelMinutes = 40;
    localStorage.setItem(CART_KEY, JSON.stringify(previousCart));

    assert.equal(readCart()[1].distance, null);
    assert.equal(readCart()[1].travelMinutes, null);
    assert.equal(readCart()[1].address, heights.address);
    assert.equal(saveCart([]), true);
    assert.deepEqual(readCart(), []);

    localStorage.setItem(CART_KEY, JSON.stringify({
        expiresAt: Date.now() - 1,
        items: [firstAid]
    }));

    assert.deepEqual(readCart(), []);
});

test("Blocked start dates and weekend preferences apply to saved courses", context => {
    // Checks date restrictions with temporary settings. Takes the test context and returns undefined.

    const snapshot = { ...bookingSettings };

    context.after(() => Object.assign(bookingSettings, snapshot));
    bookingSettings.allowWeekendStarts = false;
    bookingSettings.unavailableDates = [firstAid.date];

    assert.equal(isAvailableDate("2099-06-06"), false);
    assert.equal(calculateCart([firstAid]).isValid, false);
});
