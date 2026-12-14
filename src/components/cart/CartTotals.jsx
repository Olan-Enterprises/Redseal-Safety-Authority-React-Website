import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utilities/bookingCalculations";

function CartTotals() {
    const { trainingSubtotal, travelTotal, total, hasPendingTravel } = useCart();

    return (
        <div
            aria-live="polite"
            className="space-y-2 text-sm text-neutral-600 tabular-nums"
        >
            <div className="flex justify-between gap-2">
                Training subtotal
                <span>{formatPrice(trainingSubtotal)}</span>
            </div>
            <div className="flex justify-between gap-2">
                Travel
                <span>{hasPendingTravel && !travelTotal ? "Quote pending" : formatPrice(travelTotal)}</span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-1 border-t border-neutral-200 pt-3 text-base font-bold text-neutral-950">
                Estimated total
                <span className="text-2xl tracking-tight">{formatPrice(total)}</span>
            </div>
            {hasPendingTravel && (
                <p className="text-xs leading-relaxed text-amber-900">
                    This total excludes travel awaiting a quote. Redseal will confirm any charges before payment.
                </p>
            )}
        </div>
    );
}

export default CartTotals;
