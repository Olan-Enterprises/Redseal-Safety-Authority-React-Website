import { Pencil, Trash2, MapPin, Clock3, CalendarDays, UsersRound } from "lucide-react";

import { useCart } from "../../hooks/useCart";
import companyDetails from "../../data/companyDetails.json";
import { formatDate, formatPrice } from "../../utilities/bookingCalculations";

function CartItem({ item, compact = false }) {
    const { editItem, removeItem } = useCart();
    const { course, trainees, address, distance, sharedTravel, travelCost } = item;
    const customerVenue = item.venue === "customer";
    const venue = customerVenue ? address || "Your premises" : companyDetails.trainingAddress || "Redseal training grounds";

    const renderTravel = () => {
        // Shows the travel basis for a customer venue.
        // Parameters: None. Returns a line such as <p>Travel · Quote pending</p> or null.

        if(!customerVenue) return null;

        let charge = "Included";

        if(sharedTravel) charge = "Shared trip";
        else if(travelCost === null) charge = "Quote pending";
        else if(travelCost) charge = formatPrice(travelCost);

        return (
            <p className="mt-1 flex justify-between gap-2 text-sm text-neutral-600">
                <span>
                    Travel{distance !== null && ` · ${distance.toFixed(1)} km one way`}
                    {distance !== null && item.travelMinutes != null && ` · ~${item.travelMinutes} min`}
                    {distance !== null && (
                        <span
                            translate="no"
                            className="block text-xs whitespace-nowrap font-normal tracking-normal text-[#5E5E5E]"
                        >
                            Google Maps
                        </span>
                    )}
                </span>
                <span className="text-right">{charge}</span>
            </p>
        );
    };

    return (
        <article className={`min-w-0 wrap-anywhere ${compact ? "border-b border-neutral-200 pb-4" : "rounded-3xl border border-neutral-200 bg-white p-5 shadow-xs sm:flex sm:gap-6 sm:p-6"}`}>
            {!compact && (
                <img
                    alt=""
                    src={course.image}
                    className="mb-5 h-36 w-full rounded-2xl object-cover sm:mb-0 sm:h-auto sm:w-1/4"
                />
            )}
            <div className="min-w-0 flex-1">
                <h3 className={`font-bold tracking-tight text-neutral-950 ${compact ? "text-lg" : "text-2xl"}`}>{course.title}</h3>
                {!compact && <p className="mt-1 text-sm leading-relaxed text-neutral-600">{course.description}</p>}
                <div className="my-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-neutral-700">
                    <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-4 text-red-600" />
                        {formatDate(item.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock3 className="size-4 text-red-600" />
                        {course.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <UsersRound className="size-4 text-red-600" />
                        {trainees} {trainees === 1 ? "trainee" : "trainees"}
                    </span>
                    <span className="flex w-full items-start gap-1.5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-red-600" />
                        {venue}
                    </span>
                </div>
                {!item.valid && (
                    <p className="my-3 rounded-lg bg-red-50 p-2 text-sm font-semibold text-red-800">
                        {customerVenue && !address ? "For privacy, add this address again in this tab." : "Review the date and trainee count before checkout."}
                    </p>
                )}
                <p className="flex justify-between gap-2 text-sm text-neutral-600">
                    {trainees} × {formatPrice(course.price)}
                    {travelCost > 0 && <span>{formatPrice(item.subtotal)}</span>}
                </p>
                {renderTravel()}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-4 text-sm font-semibold text-neutral-600">
                        <button
                            type="button"
                            title={`Edit ${course.title}`}
                            onClick={() => editItem(item)}
                            className="flex items-center gap-1.5 py-2 transition-colors hover:text-red-700"
                        >
                            <Pencil className="size-3.5" />
                            Edit
                        </button>
                        <button
                            type="button"
                            title={`Remove ${course.title}`}
                            onClick={() => removeItem(item.id)}
                            className="flex items-center gap-1.5 py-2 transition-colors hover:text-red-700"
                        >
                            <Trash2 className="size-3.5" />
                            Remove
                        </button>
                    </div>
                    <strong className="text-lg text-neutral-950">{formatPrice(item.total)}</strong>
                </div>
            </div>
        </article>
    );
}

export default CartItem;
