import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, ReceiptText } from "lucide-react";

import { useCart } from "../hooks/useCart";
import CartItem from "../components/cart/CartItem";
import CartTotals from "../components/cart/CartTotals";
import { EmptyCart, CheckoutLink } from "../components/cart/CartActions";

function Cart() {
    const [confirmClear, setConfirmClear] = useState(false);
    const { items, clearCart } = useCart();

    const handleClear = () => {
        // Clears the cart after the customer confirms.
        // Parameters: None. Returns nothing, e.g. undefined.

        clearCart();
        setConfirmClear(false);
    };

    const renderSelections = () => {
        // Displays bookings and controls for adding or removing selections.
        // Parameters: None. Returns a section, for example <section>...</section>.

        return (
            <section className="min-w-0 space-y-5">
                {items.map(item => (
                    <CartItem
                        key={item.id}
                        item={item}
                    />
                ))}
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm font-semibold">
                    <Link
                        to="/bookings"
                        title="Add another course"
                        className="inline-flex items-center gap-2 text-red-700 hover:underline"
                    >
                        <Plus className="size-4" />
                        Add another course
                    </Link>
                    {confirmClear ? (
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                title="Remove all courses"
                                onClick={handleClear}
                                className="text-red-700 hover:underline"
                            >
                                Remove all courses?
                            </button>
                            <button
                                type="button"
                                title="Keep all courses"
                                onClick={() => setConfirmClear(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            title="Clear cart"
                            onClick={() => setConfirmClear(true)}
                            className="text-neutral-600 hover:text-red-700"
                        >
                            Clear cart
                        </button>
                    )}
                </div>
            </section>
        );
    };

    const renderSummary = () => {
        // Displays the combined estimate and checkout action.
        // Parameters: None. Returns a summary, for example <aside>...</aside>.

        return (
            <aside className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-40">
                <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold tracking-tight">
                    <ReceiptText className="size-6 text-red-600" />
                    Booking summary
                </h2>
                <CartTotals />
                <CheckoutLink />
                <p className="mt-4 text-center text-sm leading-relaxed text-neutral-600">
                    Redseal will confirm your dates and price before sending a PayFast payment link.
                </p>
            </aside>
        );
    };

    return (
        <div
            className="booking-container py-10 sm:py-14"
            data-booking-reveal=""
        >
            <Link
                to="/bookings"
                title="Return to all training courses"
                className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-red-700"
            >
                <ArrowLeft className="size-4" />
                Back to courses
            </Link>
            <h1 className="mt-4 mb-8 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Training <strong className="shimmer-text-red">cart</strong>
            </h1>
            {items.length ? (
                <div className="grid items-start gap-8 lg:grid-cols-[1.8fr_1fr]">
                    {renderSelections()}
                    {renderSummary()}
                </div>
            ) : <EmptyCart />}
        </div>
    );
}

export default Cart;
