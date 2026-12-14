import { useState } from "react";
import { ArrowDownUp, ArrowUpRight, Check, ChevronDown, Clock3, FileDown, Layers, Search, SearchX, SlidersHorizontal, Tag, X } from "lucide-react";

import { useCart } from "../hooks/useCart";
import TrainingHero from "../components/TrainingHero";
import { formatPrice } from "../utilities/bookingCalculations";

import trainingCourses from "../data/trainingCourses.json";
import trainingPhoto from "../assets/gallery/on-site-safety/site-walkthrough.webp";
import firstAidPhoto from "../assets/gallery/classroom-training/first-aid-practice.webp";

import "./Bookings.css";

const categories = [...new Set(trainingCourses.map(course => course.category))].sort();
const durations = ["½ day", "1 day", "1–2 days", "2 days", "2 weeks"];
const priceRanges = {
    "Under R1 000": [0, 999],
    "R1 000 – R1 499": [1000, 1499],
    "R1 500 and up": [1500, Infinity]
};
const sortOptions = ["Name A–Z", "Price low to high", "Price high to low", "Shortest first"];
const filters = [
    {
        name: "category",
        label: "All categories",
        Icon: Layers,
        options: categories
    },
    {
        name: "duration",
        label: "Any duration",
        Icon: Clock3,
        options: durations
    },
    {
        name: "price",
        label: "Any price",
        Icon: Tag,
        options: Object.keys(priceRanges)
    },
    {
        name: "sort",
        label: "Sort by",
        Icon: ArrowDownUp,
        options: sortOptions
    }
];

function CourseCard({ course, selected, onBook }) {
    const photo = course.id === "first-aid-level-02" ? firstAidPhoto : course.image;

    const openCourse = () => {
        // Opens this course for viewing or booking. No parameters, returns undefined.

        onBook(course);
    };

    return (
        <article className="course-card group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white">
            <div className="relative isolate aspect-[2.42] overflow-hidden bg-neutral-200">
                <img
                    src={photo}
                    alt=""
                    className="size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/35 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 text-xs font-semibold text-white">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3 py-1.5 backdrop-blur-sm">
                        <Clock3 className="size-3.5" />
                        {course.duration}
                    </span>
                    {selected && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-emerald-900">
                            <Check className="size-4" />
                            In cart
                        </span>
                    )}
                </div>
            </div>
            <div className="flex flex-1 flex-col p-5 xl:p-6">
                <p className="text-xs font-bold tracking-widest text-red-700 uppercase">{course.category}</p>
                <h3 className="mt-2 text-2xl leading-tight font-bold tracking-tight text-neutral-950">
                    <button
                        type="button"
                        title={`View ${course.title} details and dates`}
                        className="text-left transition-colors hover:text-red-700"
                        onClick={openCourse}
                    >
                        {course.title}
                    </button>
                </h3>
                <p className="mt-2 mb-5 text-sm leading-relaxed text-neutral-600">{course.description}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
                    <div>
                        <p className="text-2xl font-bold tracking-tight text-neutral-950">{formatPrice(course.price)}</p>
                        <p className="text-xs text-neutral-600">per person</p>
                    </div>
                    <button
                        type="button"
                        title={`Book ${course.title}`}
                        onClick={openCourse}
                        className="booking-primary text-sm"
                    >
                        {selected ? "Book again" : "Book course"}
                        <ArrowUpRight className="size-4" />
                    </button>
                </div>
            </div>
        </article>
    );
}

function Bookings() {
    const { addCourse, items } = useCart();
    const [query, setQuery] = useState("");
    const [selection, setSelection] = useState({});
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [minimum, maximum] = priceRanges[selection.price] ?? [0, Infinity];
    const activeCount = Object.values(selection).filter(Boolean).length;
    const keywords = query.trim().toLowerCase().split(/\s+/);

    const matchesFilters = (course) => {
        // Matches all search terms and active catalogue filters.
        // Parameters: course (catalogue entry). Returns a boolean, for example true.

        const description = [course.title, course.category, course.description, course.details].join(" ").toLowerCase();

        if(selection.category && selection.category !== course.category) return false;
        if(selection.duration && selection.duration !== course.duration) return false;
        if(course.price < minimum || course.price > maximum) return false;

        return keywords.every(keyword => description.includes(keyword));
    };

    const compareCourses = (first, second) => {
        // Orders two catalogue entries by name, price or approximate duration.
        // Parameters: first and second (courses). Returns a difference, e.g. -1 for first before second.

        if(selection.sort === "Name A–Z") return first.title.localeCompare(second.title);
        if(selection.sort === "Price low to high") return first.price - second.price;
        if(selection.sort === "Price high to low") return second.price - first.price;

        return durations.indexOf(first.duration) - durations.indexOf(second.duration);
    };

    const results = trainingCourses.filter(matchesFilters);

    if(selection.sort) results.sort(compareCourses);

    const resetFilters = () => {
        // Restores the full catalogue in price-list order.
        // Parameters: None. Returns nothing, for example undefined.

        setSelection({});
        setQuery("");
    };

    const updateFilter = (event) => {
        // Changes one selected catalogue filter.
        // Parameters: event (select change). Returns nothing, for example undefined.

        setSelection({
            ...selection,
            [event.target.name]: event.target.value
        });
    };

    const renderHero = () => {
        // Introduces the booking flow and links to the course catalogue.
        // Parameters: None. Returns a header, for example <header>...</header>.

        return (
            <TrainingHero
                photo={trainingPhoto}
                heading="Book your"
                emphasis="training."
                description="Choose a date, group size and venue for each course. Train at Redseal or bring our team to your workplace."
                action="Browse courses"
            >
                <a
                    href="/Redseal Safety Authority Training Price List 2026.pdf"
                    title="Download Redseal’s 2026 training price list (PDF)"
                    download
                    className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 transition-colors hover:text-red-200 hover:underline"
                >
                    <FileDown className="size-4" />
                    2026 price list
                </a>
            </TrainingHero>
        );
    };

    const renderFilters = () => {
        // Renders keyword search and the collapsible mobile filters.
        // Parameters: None. Returns controls, for example <div>...</div>.

        return (
            <div className="mb-7 flex flex-wrap gap-3 min-[1180px]:flex-nowrap">
                <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-neutral-500" />
                    <input
                        type="search"
                        value={query}
                        title="Search training courses"
                        placeholder="Find a course…"
                        onChange={event => setQuery(event.target.value)}
                        className="training-filter w-full pr-4 pl-11"
                    />
                </div>
                <button
                    type="button"
                    title="Show or hide filters"
                    aria-expanded={filtersOpen}
                    aria-controls="course-filters"
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    className="training-filter inline-flex items-center gap-2 px-3 min-[1180px]:hidden"
                >
                    <SlidersHorizontal className="size-4" />
                    Filters{activeCount > 0 && ` (${activeCount})`}
                </button>
                <div
                    id="course-filters"
                    className={`${filtersOpen ? "grid" : "hidden"} w-full gap-3 min-[450px]:grid-cols-2 md:grid-cols-4 min-[1180px]:flex min-[1180px]:w-auto`}
                >
                    {filters.map(({ name, label, Icon, options }) => (
                        <label
                            key={name}
                            className="relative min-w-0"
                        >
                            <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-600" />
                            <select
                                name={name}
                                value={selection[name] ?? ""}
                                title={`Course ${name}`}
                                onChange={updateFilter}
                                className="training-filter w-full cursor-pointer appearance-none truncate pr-9 pl-10 min-[1180px]:w-auto"
                            >
                                <option value="">{label}</option>
                                {options.map(option => <option key={option}>{option}</option>)}
                            </select>
                            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
                        </label>
                    ))}
                </div>
            </div>
        );
    };

    const renderCourses = () => {
        // Shows the matching courses or an empty state with a reset action.
        // Parameters: None. Returns a section, for example <section>...</section>.

        return (
            <section
                id="courses"
                aria-labelledby="course-heading"
                className="booking-container scroll-mt-28 pt-9 pb-16 sm:pt-11 sm:pb-24"
            >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2
                        id="course-heading"
                        className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl"
                    >
                        Training courses
                        <span
                            aria-live="polite"
                            className="rounded-full bg-red-100 px-3 py-1 text-base font-bold text-red-800"
                        >
                            {results.length}
                        </span>
                    </h2>
                    {Boolean(activeCount || query) && (
                        <button
                            type="button"
                            title="Reset all search and filter options"
                            onClick={resetFilters}
                            className="flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:underline"
                        >
                            <X className="size-4" />
                            Clear filters
                        </button>
                    )}
                </div>
                {renderFilters()}
                <div className="grid gap-6 min-[720px]:grid-cols-2 min-[1120px]:grid-cols-3">
                    {results.map((course, index) => (
                        <div
                            key={course.id}
                            data-booking-reveal=""
                            style={{ "--entrance-delay": `${index % 3 * 60}ms` }}
                        >
                            <CourseCard
                                course={course}
                                selected={items.some(item => item.courseId === course.id)}
                                onBook={addCourse}
                            />
                        </div>
                    ))}
                </div>
                {!results.length && (
                    <div className="rounded-3xl border border-neutral-200 bg-white px-6 py-14 text-center">
                        <SearchX className="mx-auto mb-3 size-9 text-red-600" />
                        <h3 className="text-xl font-bold">No matching courses</h3>
                        <p className="mt-2 text-neutral-600">Try a different keyword or clear the filters above.</p>
                    </div>
                )}
            </section>
        );
    };

    return (
        <>
            {renderHero()}
            {renderCourses()}
        </>
    );
}

export default Bookings;
