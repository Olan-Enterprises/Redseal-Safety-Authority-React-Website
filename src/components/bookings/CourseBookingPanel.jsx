import { useRef, useState, useLayoutEffect } from "react";
import { X, Plus, Check, Minus, Route, MapPin, Factory, Clock3, CircleCheck, UsersRound, ShoppingCart, CalendarDays, GraduationCap } from "lucide-react";

import { Input } from "../ui/input";
import TrainingAddress from "./TrainingAddress";
import companyDetails from "../../data/companyDetails.json";
import bookingSettings from "../../data/bookingSettings.json";
import { formatPrice, getMinimumDate, isAvailableDate } from "../../utilities/bookingCalculations";
import { getDrivingRoute, calculateTravelCost, hasDistanceService } from "../../services/distanceService";

import "./CourseBookingPanel.css";

const { minimumTrainees, maximumTrainees } = bookingSettings;
const venues = [
    {
        value: "redseal",
        title: "Redseal",
        subtitle: "Training grounds",
        Icon: GraduationCap
    },
    {
        value: "customer",
        title: "Your premises",
        subtitle: "We come to you",
        Icon: Factory
    }
];

function CourseBookingPanel({ course, item, onSave, onClose }) {
    const routeReference = useRef(null);
    const [trainees, setTrainees] = useState(item?.trainees ?? minimumTrainees);
    const [venue, setVenue] = useState(item?.venue ?? "redseal");
    const [address, setAddress] = useState(item?.address ?? "");
    const [route, setRoute] = useState(item?.distance != null ? {
        distance: item.distance,
        minutes: item.travelMinutes
    } : null);
    const [distanceFailed, setDistanceFailed] = useState(false);
    const [calculating, setCalculating] = useState(false);
    const customerVenue = venue === "customer";
    const distance = route?.distance ?? null;
    const needsDistance = customerVenue && hasDistanceService && distance === null && !distanceFailed;
    const travelCost = customerVenue ? calculateTravelCost(distance) : 0;
    const quantity = Number(trainees);
    const validQuantity = Number.isSafeInteger(quantity) && quantity >= minimumTrainees && (!maximumTrainees || quantity <= maximumTrainees);
    const subtotal = validQuantity ? course.price * quantity : 0;
    const minimumDate = getMinimumDate();

    useLayoutEffect(() => {
        // Discards in-flight route checks on unmount. No parameters, returns an abort callback.

        return () => {
            // Cancels the current request. No parameters, returns undefined.

            routeReference.current?.abort();
        };
    }, []);

    const handleAddressChange = (value) => {
        // Invalidates the previous route immediately when the address changes.
        // Parameters: value (new address string). Returns nothing, e.g. undefined.

        setAddress(value);
        setRoute(null);
        setDistanceFailed(false);
    };

    const changeVenue = (event) => {
        // Selects the training site while retaining any previously typed address.
        // Parameters: event - Radio change. Returns: Nothing, e.g. undefined.

        setVenue(event.target.value);
    };

    const validateDate = (event) => {
        // Applies unavailable dates and weekend rules to the native calendar field.
        // Parameters: event (input event). Returns nothing, e.g. undefined.

        const field = event.currentTarget;
        const unavailable = field.value && !isAvailableDate(field.value);

        field.setCustomValidity(unavailable ? "This date is unavailable. Please choose another start date." : "");
    };

    const changeTrainees = (event) => {
        // Keeps the input editable while the trainee count is incomplete.
        // Parameters: event - Number input change. Returns: Nothing, e.g. undefined.

        setTrainees(event.target.value);
    };

    const stepTrainees = (event) => {
        // Increments or decrements attendance according to the clicked button.
        // Parameters: event - Button click. Returns: Nothing, e.g. undefined.

        setTrainees(Math.max(minimumTrainees, quantity + Number(event.currentTarget.value)));
    };

    const checkDistance = async (selectedVenue) => {
        // Estimates a trip using a selected suggestion or the manually entered address.
        // Parameters: selectedVenue (optional Google PlacePrediction). Returns a promise, e.g. Promise<undefined>.

        const controller = new AbortController();
        const destination = selectedVenue?.text.text ?? address.trim();

        routeReference.current?.abort();
        routeReference.current = controller;

        setAddress(destination);
        setRoute(null);
        setCalculating(true);
        setDistanceFailed(false);

        try {
            const estimate = await getDrivingRoute(destination, selectedVenue, controller.signal);

            if(!controller.signal.aborted) setRoute(estimate);
        }
        catch {
            if(!controller.signal.aborted) setDistanceFailed(true);
        }
        finally {
            if(!controller.signal.aborted) setCalculating(false);
        }
    };

    const handleSubmit = (event) => {
        // Validates the form, requests any missing route, or saves a single cart item.
        // Parameters: event - Form submission. Returns: Nothing, e.g. undefined.

        event.preventDefault();

        const dateField = event.currentTarget.elements.trainingDate;

        if(calculating || !validQuantity) return;
        if(!isAvailableDate(dateField.value)) {
            dateField.setCustomValidity("This date is unavailable. Please choose another start date.");
            dateField.reportValidity();
            return;
        }

        if(needsDistance) {
            checkDistance();
            return;
        }

        onSave({
            id: item?.id ?? crypto.randomUUID(),
            courseId: course.id,
            date: dateField.value,
            trainees: quantity,
            venue,
            address: customerVenue ? address.trim() : "",
            distance: customerVenue ? distance : null,
            travelMinutes: customerVenue ? route?.minutes ?? null : null,
            travelCost
        });
    };

    const renderCourse = () => {
        // Displays the selected course, approximate duration and individual price.
        // Parameters: None. Returns: A header, e.g. <header>First Aid Level 01</header>.

        return (
            <header className="relative isolate overflow-hidden bg-neutral-950 p-5 text-white sm:p-7">
                <img
                    src={course.image}
                    alt=""
                    className="absolute inset-0 -z-20 size-full object-cover opacity-45"
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-tr from-neutral-950 via-neutral-950/60 to-red-950/10" />
                <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-300">
                        <span className="h-0.5 w-6 rounded-full bg-red-500" />
                        {item ? "Edit training" : "Book training"}
                    </span>
                    <button
                        type="button"
                        title="Close training details"
                        onClick={onClose}
                        className="grid size-10 place-items-center rounded-full border border-white/25 bg-black/25 backdrop-blur-sm transition-colors hover:bg-red-600"
                    >
                        <X className="size-5" />
                    </button>
                </div>
                <h2
                    id="course-panel-title"
                    className="mt-6 text-3xl font-extrabold tracking-tight"
                >
                    {course.title}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
                    <span className="flex items-center gap-1.5">
                        <Clock3 className="size-4 text-red-300" />
                        {course.duration}
                    </span>
                    <span className="border-l border-white/40 pl-4">{formatPrice(course.price)} per person</span>
                </div>
            </header>
        );
    };

    const renderSchedule = () => {
        // Renders independent date and attendance controls for this course.
        // Parameters: None. Returns: A field group, e.g. <div>Preferred start date</div>.

        return (
            <div className="grid min-w-0 gap-5 min-[390px]:grid-cols-[1fr_9rem]">
                <div className="min-w-0">
                    <label
                        htmlFor="training-date"
                        className="mb-2 flex items-center gap-2 text-sm font-bold"
                    >
                        <CalendarDays className="size-4 text-red-600" />
                        Preferred start date
                    </label>
                    <Input
                        type="date"
                        name="trainingDate"
                        id="training-date"
                        title="Choose your preferred training start date"
                        min={minimumDate}
                        onChange={validateDate}
                        defaultValue={item?.date}
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="training-trainees"
                        className="mb-2 flex items-center gap-2 text-sm font-bold"
                    >
                        <UsersRound className="size-4 text-red-600" />
                        Trainees
                    </label>
                    <div className="flex h-11 items-center rounded-xl border border-neutral-300 bg-white px-1 shadow-xs focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/25">
                        <button
                            type="button"
                            title="Remove a trainee"
                            className="course-stepper"
                            disabled={quantity <= minimumTrainees}
                            value="-1"
                            onClick={stepTrainees}
                        >
                            <Minus className="size-4" />
                        </button>
                        <input
                            type="number"
                            inputMode="numeric"
                            title="Number of trainees"
                            id="training-trainees"
                            className="min-w-0 flex-1 text-center font-bold outline-none"
                            min={minimumTrainees}
                            max={maximumTrainees ?? undefined}
                            value={trainees}
                            onChange={changeTrainees}
                            required
                        />
                        <button
                            type="button"
                            title="Add a trainee"
                            className="course-stepper"
                            disabled={maximumTrainees !== null && quantity >= maximumTrainees}
                            value="1"
                            onClick={stepTrainees}
                        >
                            <Plus className="size-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const renderAddress = () => {
        // Displays the address field, route details or an option to request a manual quote.
        // Parameters: None. Returns: An address section, e.g. <div>Training address</div>.

        return (
            <div className="mt-4 space-y-2">
                <TrainingAddress
                    address={address}
                    onChange={handleAddressChange}
                    onSelect={checkDistance}
                />
                <div
                    className="space-y-2 text-xs leading-relaxed text-neutral-600"
                    aria-live="polite"
                >
                    {hasDistanceService && <p>Confirm the venue address before adding this course to your cart.</p>}
                    {distanceFailed && (
                        <p className="text-amber-800">
                            We couldn’t verify this route. Check the address or choose a more precise suggestion. You can still request a quote.{" "}
                            <button
                                type="button"
                                title="Retry driving distance calculation"
                                onClick={() => checkDistance()}
                                className="font-semibold underline"
                            >
                                Try again
                            </button>
                        </p>
                    )}
                    {route && (
                        <div className="space-y-1 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                            <p className="flex items-center gap-2 font-semibold text-neutral-800">
                                <Route className="size-4 shrink-0 text-red-600" />
                                {distance.toFixed(1)} km from Redseal HQ
                                {route.minutes != null && ` · About ${route.minutes} min`}
                            </p>
                            {route.destination && route.destination !== address && <p>Matched venue · {route.destination}</p>}
                            {bookingSettings.travel.returnJourney && <p>Return distance · {(distance * 2).toFixed(1)} km</p>}
                        </div>
                    )}
                    {bookingSettings.travel.includedRadiusKilometres === null
                        ? <p>Travel within Durban (031) is included. Redseal will confirm any additional travel costs for venues outside this area.</p>
                        : <p>Redseal will confirm travel costs and the number of trips required.</p>}
                </div>
            </div>
        );
    };

    const renderVenue = () => {
        // Offers training at Redseal or the customer's location.
        // Parameters: None. Returns: A selection group, e.g. <fieldset>Training venue</fieldset>.

        return (
            <fieldset disabled={calculating}>
                <legend className="mb-2 flex items-center gap-2 text-sm font-bold">
                    <MapPin className="size-4 text-red-600" />
                    Training venue
                </legend>
                <div className="grid gap-3 min-[360px]:grid-cols-2">
                    {venues.map(({ value, title, subtitle, Icon }) => (
                        <label
                            key={value}
                            className="group relative flex cursor-pointer flex-col rounded-2xl border border-neutral-200 p-3 transition-colors hover:border-red-300 has-checked:border-red-500 has-checked:bg-red-50/70 has-focus-visible:outline-2 has-focus-visible:outline-red-600 sm:p-4"
                        >
                            <input
                                type="radio"
                                title={title}
                                name="venue"
                                value={value}
                                className="peer sr-only"
                                checked={venue === value}
                                onChange={changeVenue}
                            />
                            <Icon className="mb-2 size-6 text-neutral-500 peer-checked:text-red-600" />
                            <CircleCheck className="absolute top-3 right-3 size-5 fill-red-600 text-white opacity-0 transition-opacity peer-checked:opacity-100" />
                            <span className="text-sm font-bold">{title}</span>
                            <span className="text-xs text-neutral-600">{subtitle}</span>
                        </label>
                    ))}
                </div>
                {customerVenue ? renderAddress() : (
                    <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                        {companyDetails.trainingAddress || "Redseal will confirm the training address with your dates."} No travel charge.
                    </p>
                )}
            </fieldset>
        );
    };

    const renderSummary = () => {
        // Displays the updated course estimate and the next action.
        // Parameters: None. Returns: A cost summary, e.g. <footer>Add to cart</footer>.

        const action = item ? "Save changes" : "Add to cart";
        const ActionIcon = needsDistance ? Route : item ? Check : ShoppingCart;

        return (
            <footer className="shrink-0 border-t border-neutral-200 bg-white px-5 py-4 shadow-[0_-8px_28px_-16px_rgba(0,0,0,0.14)] sm:px-7 sm:py-5">
                {customerVenue && (
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs text-neutral-600">
                        <span>Travel estimate</span>
                        <span>{travelCost === null ? "To be confirmed" : formatPrice(travelCost)}</span>
                    </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div aria-live="polite">
                        <p className="text-xs font-medium text-neutral-600">{travelCost === null ? "Training only" : "Estimated total"}</p>
                        <p className="text-xl font-extrabold tracking-tight tabular-nums sm:text-2xl">
                            {validQuantity ? formatPrice(subtotal + (travelCost ?? 0)) : "—"}
                        </p>
                    </div>
                    <button
                        type="submit"
                        title={needsDistance ? "Check driving distance" : action}
                        disabled={calculating}
                        className="group flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition-colors hover:bg-red-700 disabled:cursor-wait disabled:bg-neutral-400 disabled:shadow-none sm:px-7"
                    >
                        <ActionIcon className="size-4 motion-safe:transition-transform motion-safe:group-hover:scale-110" />
                        {calculating ? "Checking…" : needsDistance ? "Check distance" : action}
                    </button>
                </div>
            </footer>
        );
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex h-full min-w-0 flex-col"
        >
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {renderCourse()}
                <div className="space-y-6 p-5 sm:p-7">
                    <p className="text-sm leading-relaxed text-neutral-600">{course.details || course.description}</p>
                    {renderSchedule()}
                    {renderVenue()}
                </div>
            </div>
            {renderSummary()}
        </form>
    );
}

export default CourseBookingPanel;
