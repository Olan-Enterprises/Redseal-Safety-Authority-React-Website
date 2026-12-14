import { Link } from "react-router-dom";
import { ArrowRight, ShoppingCart } from "lucide-react";

import { useCart } from "../../hooks/useCart";

function EmptyCart({ onClose }) {
    return (
        <div className="mx-auto flex max-w-sm flex-col items-center gap-4 py-14 text-center">
            <ShoppingCart className="size-10 text-red-600" />
            <h2 className="text-2xl font-bold tracking-tight">Your cart is empty</h2>
            <p className="text-neutral-600">Choose a course and set your preferred date, group size and venue.</p>
            <Link
                to="/bookings"
                title="Explore training courses"
                onClick={onClose}
                className="booking-primary mt-2"
            >
                Browse courses
                <ArrowRight className="size-4" />
            </Link>
        </div>
    );
}

function CheckoutLink({ onClose }) {
    const { isValid } = useCart();

    if(!isValid) return <p className="mt-4 text-sm font-semibold text-red-700">Edit the highlighted bookings to continue.</p>;

    return (
        <Link
            to="/checkout"
            title="Proceed to checkout"
            onClick={onClose}
            className="booking-primary mt-5 w-full"
        >
            Proceed to checkout
            <ArrowRight className="size-5" />
        </Link>
    );
}

export { EmptyCart, CheckoutLink };
