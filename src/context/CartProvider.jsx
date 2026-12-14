import { useLocation } from "react-router-dom";
import { useState, useEffect, useReducer } from "react";

import { CartContext } from "../hooks/useCart";
import { readCart, saveCart, CART_KEY } from "../services/cartStorage";
import BookingDialog from "../components/bookings/BookingDialog";
import { calculateCart, getCourse } from "../utilities/bookingCalculations";

function cartReducer(state, action) {
    // Applies one cart change while preserving the order and identity of repeated courses.
    // Parameters: state (current cart), action (object) describing a change.
    // Returns the selections and whether to persist them, e.g. { selections: [], local: true }.

    const selections = [...state.selections];

    if(action.type === "save") {
        const position = selections.findIndex(item => item.id === action.item.id);

        if(position < 0) selections.push(action.item);
        else selections[position] = action.item;
    }
    else if(action.type === "remove") {
        const position = selections.findIndex(item => item.id === action.id);

        if(position >= 0) selections.splice(position, 1);
    }
    else return {
        selections: action.items,
        local: action.type === "clear"
    };

    return {
        selections,
        local: true
    };
}

function initialiseCart() {
    // Restores a stored cart without extending its expiry.
    // Parameters: None. Returns a state object, e.g. { selections: [], local: false }.

    return {
        selections: readCart(),
        local: false
    };
}

function CartProvider({ children }) {
    const location = useLocation();
    const [state, dispatch] = useReducer(cartReducer, null, initialiseCart);
    const [storageAvailable, setStorageAvailable] = useState(true);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [configuration, setConfiguration] = useState(null);
    const cart = calculateCart(state.selections);

    useEffect(() => {
        // Dismisses overlays on route changes, including browser back navigation.
        // Parameters: None. Returns nothing, for example undefined.

        const courseId = new URLSearchParams(location.search).get("course");
        const course = location.pathname === "/bookings" && getCourse(courseId);

        setDrawerOpen(false);
        setConfiguration(course ? { course } : null);
    }, [location.pathname, location.search]);

    useEffect(() => {
        // Listens for cart changes from another tab without writing them back.
        // Parameters: None. Returns a cleanup function, for example removeEventListener.

        const synchroniseCart = (event) => {
            // Imports an updated cart after a storage event.
            // Parameters: event (StorageEvent). Returns nothing, for example undefined.

            if(event.key !== CART_KEY && event.key !== null) return;

            dispatch({
                type: "replace",
                items: readCart()
            });
        };

        window.addEventListener("storage", synchroniseCart);

        return () => window.removeEventListener("storage", synchroniseCart);
    }, []);

    useEffect(() => {
        // Persists only changes made in this tab, preventing a storage event loop.
        // Parameters: None. Returns nothing, e.g. undefined.

        if(state.local) setStorageAvailable(saveCart(state.selections));
    }, [state]);

    const clearCart = () => {
        // Removes every training selection.
        // Parameters: None. Returns nothing, for example undefined.

        dispatch({
            type: "clear",
            items: []
        });
    };

    const removeItem = (id) => {
        // Removes one booking by its unique selection ID.
        // Parameters: id (string). Returns nothing, for example undefined.

        dispatch({
            type: "remove",
            id
        });
    };

    const editItem = (item) => {
        // Opens the configuration form for a single selection.
        // Parameters: item (cart entry). Returns nothing, for example undefined.

        setConfiguration({
            course: getCourse(item.courseId),
            item
        });
    };

    const addCourse = (course) => {
        // Opens a new training form even when the same course is already selected.
        // Parameters: course (catalogue entry). Returns nothing, for example undefined.

        setConfiguration({ course });
    };

    const saveItem = (item) => {
        // Saves an independent booking and shows the cart after new additions.
        // Parameters: item (course configuration). Returns nothing, for example undefined.

        dispatch({
            type: "save",
            item: {
                ...item,
                addressKey: item.address ? crypto.randomUUID() : undefined
            }
        });

        if(!configuration.item) setDrawerOpen(true);

        setConfiguration(null);
    };

    const openCart = () => {
        // Opens the global cart drawer. No parameters, returns undefined.

        setDrawerOpen(true);
    };

    const closePanel = () => {
        // Returns from an edit to the cart or dismisses the current panel. No parameters, returns undefined.

        if(configuration) setConfiguration(null);
        else setDrawerOpen(false);
    };

    const value = {
        ...cart,
        addCourse,
        editItem,
        removeItem,
        clearCart,
        openCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
            <BookingDialog
                requestedPanel={configuration ?? (drawerOpen ? "cart" : null)}
                storageAvailable={storageAvailable}
                onSave={saveItem}
                onClose={closePanel}
            />
        </CartContext.Provider>
    );
}

export default CartProvider;
