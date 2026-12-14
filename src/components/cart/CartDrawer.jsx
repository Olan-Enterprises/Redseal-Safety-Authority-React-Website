import { Link } from "react-router-dom";
import { X, ShoppingCart } from "lucide-react";

import CartItem from "./CartItem";
import CartTotals from "./CartTotals";
import { useCart } from "../../hooks/useCart";
import { EmptyCart, CheckoutLink } from "./CartActions";

function CartDrawer({ onClose, storageAvailable }) {
    const { items } = useCart();

    return (
        <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4 sm:px-7">
                <ShoppingCart className="size-5 text-red-600" />
                <h2 className="text-xl font-bold tracking-tight">Your cart ({items.length})</h2>
                <button
                    type="button"
                    title="Close cart and continue browsing"
                    onClick={onClose}
                    className="ml-auto rounded-full bg-neutral-100 p-2.5 transition-colors hover:bg-red-50 hover:text-red-700"
                >
                    <X className="size-5" />
                </button>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto">
                <div className="flex-1 space-y-5 p-5 sm:p-7">
                    {!storageAvailable && <p role="alert">Storage unavailable. Keep this tab open to retain your cart.</p>}
                    {!items.length && <EmptyCart onClose={onClose} />}
                    {items.map(item => (
                        <CartItem
                            key={item.id}
                            item={item}
                            compact
                        />
                    ))}
                </div>
                {items.length > 0 && (
                    <div className="[@media(min-height:620px)]:sticky bottom-0 shrink-0 border-t border-neutral-200 bg-white p-5 shadow-[0_-8px_32px_#00000008] sm:px-7">
                        <CartTotals />
                        <CheckoutLink onClose={onClose} />
                        <div className="mt-4 flex justify-between text-sm font-semibold">
                            <button
                                type="button"
                                title="Continue browsing"
                                onClick={onClose}
                                className="transition-colors hover:text-red-700"
                            >
                                Continue browsing
                            </button>
                            <Link
                                to="/cart"
                                title="Review full cart"
                                onClick={onClose}
                                className="text-red-700 hover:underline"
                            >
                                View full cart
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CartDrawer;
