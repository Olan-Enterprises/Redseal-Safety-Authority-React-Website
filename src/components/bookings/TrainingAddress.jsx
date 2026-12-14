import { MapPin } from "lucide-react";
import { useRef, useState, useEffect } from "react";

import { Input } from "../ui/input";
import { isVenue, suggestAddresses, hasDistanceService } from "../../services/distanceService";

const SEARCH_DELAY = 400;

function TrainingAddress({ address, onChange, onSelect }) {
    const session = useRef({});
    const [searching, setSearching] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [status, setStatus] = useState("");
    const expanded = searching && suggestions.length > 0;

    useEffect(() => {
        // Debounces street searches and cancels stale requests when the address changes.
        // Parameters: None. Returns cleanup for the timer and request, or undefined when closed.

        if(!searching) return;

        const controller = new AbortController();
        const search = async () => {
            // Populates the suggestions while leaving free text available on failure.
            // Parameters: None. Returns a promise, e.g. Promise<undefined>.

            setStatus("Finding addresses…");

            try {
                const results = await suggestAddresses(address, session.current, controller.signal);

                if(controller.signal.aborted) return;

                setSuggestions(results);
                setStatus(results.length ? "" : "No exact match. Include the building number, street and town or enter the address manually.");
            }
            catch {
                if(!controller.signal.aborted) setStatus("Suggestions are unavailable. Enter the full address manually.");
            }
        };
        const timer = window.setTimeout(search, SEARCH_DELAY);

        return () => {
            // Cancels the pending search. No parameters, returns undefined.

            window.clearTimeout(timer);
            controller.abort();
        };
    }, [address, searching]);

    const dismiss = () => {
        // Closes the suggestion list without changing the address. No parameters, returns undefined.

        setSearching(false);
        setActiveIndex(-1);
        setSuggestions([]);
        setStatus("");
    };

    const endSearch = () => {
        // Retires the billing token when a search ends. No parameters, returns undefined.

        session.current = {};
        dismiss();
    };

    const updateAddress = (event) => {
        // Clears previous matches and starts a new search when enough text is present.
        // Parameters: event (input change). Returns nothing, e.g. undefined.

        const value = event.target.value;

        if(value.trim()) dismiss();
        else endSearch();

        onChange(value);
        setSearching(hasDistanceService && value.trim().length >= 3);
    };

    const chooseVenue = (venue) => {
        // Uses broad matches for editing and precise venues for driving estimates.
        // Parameters: venue (Google PlacePrediction). Returns nothing, e.g. undefined.

        endSearch();

        if(isVenue(venue)) {
            onSelect(venue);
            return;
        }

        onChange(venue.text.text);
        setStatus("Add the building number and street or venue name to estimate travel.");
    };

    const keepFocus = (event) => {
        // Keeps the input focused until a suggestion is selected.
        // Parameters: event (mouse press). Returns nothing, e.g. undefined.

        event.preventDefault();
    };

    const handleKey = (event) => {
        // Moves through suggestions and lets Escape close the list before closing the dialog.
        // Parameters: event (keyboard event). Returns nothing, e.g. undefined.

        if(event.key === "Escape" && searching) {
            event.preventDefault();
            endSearch();
            return;
        }

        if(!expanded) return;

        if(event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            chooseVenue(suggestions[activeIndex]);
        }
        else if(event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();

            const last = suggestions.length - 1;
            const next = event.key === "ArrowDown" ? Math.min(last, activeIndex + 1) : activeIndex <= 0 ? last : activeIndex - 1;

            setActiveIndex(next);
            document.getElementById(`training-place-${next}`)?.scrollIntoView({ block: "nearest" });
        }
    };

    return (
        <>
            <label
                className="block text-sm font-bold"
                htmlFor="training-address"
            >
                Training address
            </label>
            <Input
                title="Enter the street, suburb and city of the training venue"
                id="training-address"
                role={hasDistanceService ? "combobox" : undefined}
                aria-autocomplete={hasDistanceService ? "list" : undefined}
                aria-expanded={hasDistanceService ? expanded : undefined}
                aria-controls={expanded ? "training-places" : undefined}
                aria-activedescendant={activeIndex >= 0 ? `training-place-${activeIndex}` : undefined}
                autoComplete={hasDistanceService ? "off" : "street-address"}
                placeholder="Street address, suburb and city"
                value={address}
                onChange={updateAddress}
                onBlur={endSearch}
                onKeyDown={handleKey}
                minLength={5}
                maxLength={240}
                pattern=".*\S.{3,}\S.*"
                required
            />
            {expanded && (
                <ul
                    role="listbox"
                    aria-label="Suggested addresses"
                    id="training-places"
                    className="max-h-60 divide-y divide-neutral-100 overflow-y-auto rounded-xl border border-neutral-200 bg-white text-sm shadow-md"
                >
                    {suggestions.map((venue, index) => (
                        <li
                            key={venue.placeId}
                            role="option"
                            id={`training-place-${index}`}
                            aria-selected={index === activeIndex}
                            onMouseDown={keepFocus}
                            onClick={() => chooseVenue(venue)}
                            className="flex cursor-pointer items-center gap-2 p-3 transition-colors hover:bg-red-50 aria-selected:bg-red-50"
                        >
                            <MapPin className="size-4 shrink-0 text-red-600" />
                            {venue.text.text}
                        </li>
                    ))}
                </ul>
            )}
            {status && (
                <p
                    role="status"
                    className="text-xs text-neutral-600"
                >
                    {status}
                </p>
            )}
            {hasDistanceService && (
                <p className="text-xs text-[#5E5E5E]">
                    <span
                        translate="no"
                        className="whitespace-nowrap font-normal tracking-normal"
                    >
                        Google Maps
                    </span>
                    {" · "}
                    <a
                        href="https://maps.google.com/help/terms_maps/"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Google Maps terms of service"
                        className="underline"
                    >
                        Terms
                    </a>
                    {" · "}
                    <a
                        href="https://policies.google.com/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Google privacy policy"
                        className="underline"
                    >
                        Privacy
                    </a>
                </p>
            )}
        </>
    );
}

export default TrainingAddress;
