import { isCartItem } from "../utilities/bookingCalculations.js";
import bookingSettings from "../data/bookingSettings.json" with { type: "json" };

const CART_KEY = "redsealTrainingCart";
const ADDRESS_KEY = "redsealTrainingAddresses";
const CART_LIFETIME = bookingSettings.cartExpiryDays * 86400000;

function readCart() {
    // Restores unexpired selections, keeping precise customer addresses local to the tab.
    // Parameters: None. Returns an array of configurations, for example [] for a new visitor.

    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY));

        if(!cart || !Array.isArray(cart.items) || !Number.isFinite(cart.expiresAt)) return [];
        if(cart.expiresAt <= Date.now()) {
            sessionStorage.removeItem(ADDRESS_KEY);
            localStorage.removeItem(CART_KEY);

            return [];
        }

        const addresses = JSON.parse(sessionStorage.getItem(ADDRESS_KEY)) ?? {};
        const selections = [];

        for(const item of cart.items) {
            if(!isCartItem(item)) continue;

            const address = addresses[item.addressKey];

            selections.push({
                ...item,
                address: typeof address === "string" ? address : "",
                distance: null,
                travelMinutes: null
            });
        }

        return selections;
    }
    catch(error) {
        console.warn("Could not restore training cart", error.message);

        return [];
    }
}

function saveCart(selections) {
    // Persists selections and ephemeral addresses separately, omitting Google route data, totals and contact details.
    // Parameters: selections (array) of current courses. Returns storage success, for example true.

    const addresses = {};
    const items = [];

    for(const { id, courseId, date, trainees, venue, address, addressKey } of selections) {
        if(address && addressKey) addresses[addressKey] = address;

        items.push({
            id,
            courseId,
            date,
            trainees,
            venue,
            addressKey
        });
    }

    try {
        if(!items.length) {
            sessionStorage.removeItem(ADDRESS_KEY);
            localStorage.removeItem(CART_KEY);

            return true;
        }

        sessionStorage.setItem(ADDRESS_KEY, JSON.stringify(addresses));
        localStorage.setItem(CART_KEY, JSON.stringify({
            expiresAt: Date.now() + CART_LIFETIME,
            items
        }));

        return true;
    }
    catch(error) {
        console.warn("Could not persist training cart", error.message);

        return false;
    }
}

export { CART_KEY, readCart, saveCart };
