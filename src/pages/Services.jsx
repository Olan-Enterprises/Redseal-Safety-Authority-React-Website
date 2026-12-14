import Lenis from "lenis";
import { useRef, useState, useEffect } from "react";
import { AlertTriangle, ArrowRight, ArrowUpRight, Award, BriefcaseMedical, Building2, Calendar, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Clock, Compass, Drill, FileSpreadsheet, Flame, FolderCheck, Hammer, HardHat, MapPin, Phone, Scale, ShieldAlert, ShieldCheck, Truck, Users } from "lucide-react";

import Footer from "../components/Footer";
import TrainingHero from "../components/TrainingHero";
import TopNavigation from "../components/TopNavigation";

import companyDetails from "../data/companyDetails.json";
import trainingCourses from "../data/trainingCourses.json";

import { getCourse, formatPrice } from "../utilities/bookingCalculations";

const LOGO_SLIDER_NORMAL_VELOCITY_PIXELS = 1.6;
const LOGO_SLIDER_DECELERATION_FACTOR = 0.05;
const LOGO_SLIDER_ACCELERATION_FACTOR = 0.05;
const LOGO_SLIDER_ITEM_SPACING_PIXELS = 64;
const COURSE_CAROUSEL_AUTO_CYCLE_MILLISECONDS = 7000;

const accreditationLogos = [
    {
        name: "QCTO - Quality Council for Trades and Occupations",
        imageSource: "/src/assets/accreditations/qcto.svg",
        imageAltText: "Quality Council for Trades and Occupations QCTO logo"
    },
    {
        name: "SAQA - South African Qualifications Authority",
        imageSource: "/src/assets/accreditations/saqa.svg",
        imageAltText: "South African Qualifications Authority SAQA logo"
    },
    {
        name: "Department of Employment and Labour",
        imageSource: "/src/assets/accreditations/labour.svg",
        imageAltText: "Department of Employment and Labour Republic of South Africa logo"
    },
    {
        name: "CETA - Construction Education and Training Authority",
        imageSource: "/src/assets/accreditations/ceta.svg",
        imageAltText: "Construction Education and Training Authority CETA logo"
    },
    {
        name: "HWSETA - Health and Welfare SETA",
        imageSource: "/src/assets/accreditations/hwseta.svg",
        imageAltText: "Health and Welfare SETA HWSETA logo"
    },
    {
        name: "TETA - Transport Education Training Authority",
        imageSource: "/src/assets/accreditations/teta.svg",
        imageAltText: "Transport Education Training Authority TETA logo"
    },
    {
        name: "SAIOSH - South African Institute of Occupational Safety and Health",
        imageSource: "/src/assets/accreditations/saiosh.svg",
        imageAltText: "South African Institute of Occupational Safety and Health SAIOSH logo"
    },
    {
        name: "IWH - Institute for Work at Height",
        imageSource: "/src/assets/accreditations/iwh.svg",
        imageAltText: "Institute for Work at Height IWH logo"
    }
];
const firstAidLevelTwo = getCourse("first-aid-level-02");
const accreditedTrainingCourses = [
    {
        ...getCourse("first-aid-level-01"),
        shortLabel: "First Aid Level 01",
        priceNote: (
            <a
                href={`/bookings?course=${firstAidLevelTwo.id}`}
                title="Book First Aid Level 02"
                className="underline underline-offset-4 transition-colors hover:text-white"
            >
                {firstAidLevelTwo.title} • {formatPrice(firstAidLevelTwo.price)} ({firstAidLevelTwo.duration})
            </a>
        ),
        modules: [
            "The Objective of First Aid",
            "Anatomy and Physiology",
            "Cardiopulmonary Resuscitation",
            "Legal And Ethical Considerations",
            "Primary Survey"
        ],
        moreNote: "and many more.",
        imageAltText: "First Aid emergency medical response and CPR training",
        Icon: BriefcaseMedical
    },
    {
        ...getCourse("fire-level-01"),
        shortLabel: "Firefighting",
        title: "Basic Firefighting Training",
        priceNote: "Fire Level 01 • Per Person",
        modules: [
            "The Fire Triangle",
            "Classification of Fires",
            "P.A.S.S. Method",
            "Fire Extinguisher Methods",
            "Fire Prevention Methods"
        ],
        moreNote: "and many more.",
        imageAltText: "Basic Firefighting hands-on fire extinguisher training",
        Icon: Flame
    },
    {
        ...getCourse("she-representative"),
        shortLabel: "SHE Rep",
        title: "SHE Rep Training",
        priceNote: "SHE Representative • Per Person",
        modules: [
            "SHE REP Duties",
            "OHS Act, 1993",
            "Legislation Framework",
            "Emergency Procedures",
            "Toolbox Topics and Register"
        ],
        moreNote: "OHS Act statutory alignment.",
        imageAltText: "SHE Representative occupational safety training session",
        Icon: Users
    },
    {
        ...getCourse("work-at-heights"),
        shortLabel: "Working at Heights",
        title: "Working at Heights Training",
        priceNote: "Work at Heights • Per Person",
        modules: [
            "Correctly demonstrate how to put on a harness",
            "Principles of Fall Arrest and attachments",
            "Principles of Restraint",
            "Visual and Tactile Inspection of a full-body harness",
            "Understand the need for emergency planning and the effects of suspension trauma"
        ],
        moreNote: "and many more modules to learn.",
        imageAltText: "Working at Heights fall arrest and harness safety training",
        Icon: HardHat
    },
    {
        ...getCourse("hira"),
        shortLabel: "HIRA",
        title: "HIRA (Hazard Identification and Risk Assessment)",
        priceNote: "Risk Assessment • Per Person",
        modules: [
            "Understand the need for Risk Management",
            "The Processes involved in effective risk management",
            "Effectively Identify Hazards in your work areas",
            "Calculate and evaluate/categorize the risk",
            "Develop personalized safe working procedures"
        ],
        moreNote: "and many more modules.",
        imageAltText: "Hazard Identification and Risk Assessment workplace safety audit",
        Icon: AlertTriangle
    },
    {
        ...getCourse("confined-space-work"),
        shortLabel: "Confined Space",
        title: "Confined Space Training",
        priceNote: "Confined Space Work • Per Person",
        modules: [
            "Types of Confined Spaces",
            "Pre-Entry Requirements",
            "Hazard Testing",
            "Safety Controller Duties",
            "Permits and Safe Practices"
        ],
        moreNote: "and many more modules to cover.",
        imageAltText: "Confined Space hazard testing and safe entry training",
        Icon: ShieldAlert
    },
    {
        ...getCourse("incident-investigation"),
        shortLabel: "Incident Investigation",
        priceNote: "Root Cause & Annexure 1 • Per Person",
        modules: [
            "Legislative framework of workplace health and safety",
            "Investigation Procedures",
            "How to fill in Annexure 1",
            "Initiating the investigation",
            "Consequences for non-compliance"
        ],
        moreNote: "and many more modules.",
        imageAltText: "Workplace incident investigation and Annexure 1 training",
        Icon: ClipboardCheck
    },
    {
        ...getCourse("legal-liability"),
        shortLabel: "Legal Liability",
        priceNote: "OHS Act Compliance • Per Person",
        modules: [
            "Driving Forces for Legal Compliance",
            "Criminal Liability - common law and legislation",
            "Civil Liability - common law and legislation",
            "Legal Liabilities Table",
            "Legal Compliance Management"
        ],
        moreNote: "and many more modules.",
        imageAltText: "Legal Liability occupational health and safety workshop",
        Icon: Scale
    },
    {
        ...getCourse("power-tools"),
        shortLabel: "Power Tools",
        title: "Power Tool Training",
        priceNote: "Use & Maintenance • Per Person",
        modules: [
            "Correctly use electric power tools",
            "Apply safety procedures",
            "Follow procedures that apply to safe working procedures",
            "Understanding of hazards involving power tools",
            "Power Tools Checklist"
        ],
        moreNote: "and many more modules to learn.",
        imageAltText: "Safe operation and maintenance of electric power tools",
        Icon: Drill
    },
    {
        ...getCourse("hand-tools"),
        shortLabel: "Hand Tools",
        title: "Hand Tools Training",
        priceNote: "Safe Handling & PPE • Per Person",
        modules: [
            "Inspections and checklist",
            "Electrical safety",
            "Understanding the hazards involving hand tools",
            "Red tagging",
            "Safe stacking and Storage"
        ],
        moreNote: "and many more modules to learn.",
        imageAltText: "Hand tools inspection checklist and safe workplace practices",
        Icon: Hammer
    },
    {
        ...getCourse("fall-protection-planner"),
        shortLabel: "Fall Protection Planner",
        title: "Fall Protection Planner Training",
        priceNote: "Advanced Planning • Per Person",
        modules: [
            "Limitations of fall arrest equipment",
            "Perform risk assessments against a fall protection plan",
            "Complying with a fall protection plan and policy",
            "Managing safety of personnel and perform fall arrest rescue",
            "Construction regulations"
        ],
        moreNote: "and many more modules to learn.",
        imageAltText: "Fall Protection Planner developing elevated rescue and safety plans",
        Icon: Compass
    }
];

function Services() {
    const [currentCourseIndex, setCurrentCourseIndex] = useState(0);
    const logoSliderTrackReference = useRef(null);
    const logoSliderFirstSetReference = useRef(null);
    const isLogoSliderHoveredReference = useRef(false);
    const logoSliderPositionReference = useRef(0);
    const logoSliderVelocityReference = useRef(LOGO_SLIDER_NORMAL_VELOCITY_PIXELS);
    const logoSliderSingleSetWidthReference = useRef(1800);
    const logoSliderAnimationFrameReference = useRef(null);
    const courseProgressReference = useRef(null);
    const isCourseHoveredReference = useRef(false);
    const courseTimeRemainingReference = useRef(COURSE_CAROUSEL_AUTO_CYCLE_MILLISECONDS);
    const courseLastTimestampReference = useRef(0);
    const courseAnimationFrameReference = useRef(null);

    const handleLogoSliderMouseEnter = () => {
        // Triggers smooth deceleration of the accreditation logo slider on hover.
        // Parameters: None.
        // Returns: undefined - Sets isLogoSliderHoveredReference to true.
        // Example return: undefined.

        isLogoSliderHoveredReference.current = true;
    };

    const handleLogoSliderMouseLeave = () => {
        // Restores steady motion of the accreditation logo slider after hover ends.
        // Parameters: None.
        // Returns: undefined - Sets isLogoSliderHoveredReference to false.
        // Example return: undefined.

        isLogoSliderHoveredReference.current = false;
    };

    const resetCourseProgress = () => {
        // Restarts the course timer and clears the shared navigation progress border.
        // Parameters: None.
        // Returns: undefined.
        // Example return: undefined.

        courseTimeRemainingReference.current = COURSE_CAROUSEL_AUTO_CYCLE_MILLISECONDS;
        courseLastTimestampReference.current = performance.now();
        courseProgressReference.current?.setAttribute("stroke-dashoffset", "100");
    };

    const handleNextCourse = () => {
        // Advances the accredited courses carousel to the next course and resets its navigation progress border.
        // Parameters: None.
        // Returns: undefined - Updates the active course and resets the progress border.
        // Example return: undefined.

        resetCourseProgress();
        setCurrentCourseIndex(previousIndex => (previousIndex + 1) % accreditedTrainingCourses.length);
    };

    const handlePreviousCourse = () => {
        // Navigates the accredited courses carousel to the previous course and resets its navigation progress border.
        // Parameters: None.
        // Returns: undefined - Updates the active course and resets the progress border.
        // Example return: undefined.

        resetCourseProgress();
        setCurrentCourseIndex(previousIndex => (previousIndex - 1 + accreditedTrainingCourses.length) % accreditedTrainingCourses.length);
    };

    const handleSelectCourse = (targetIndex) => {
        // Selects a specific course in the accredited courses carousel and resets its cycle timer.
        // Parameters: targetIndex (number) - Zero-based index of the course to display.
        // Returns: undefined - Updates the active course and resets the progress border.
        // Example return: undefined.

        resetCourseProgress();
        setCurrentCourseIndex(targetIndex);
    };

    const handleCourseMouseEnter = () => {
        // Pauses automatic advancement of the courses carousel while hovered.
        // Parameters: None.
        // Returns: undefined - Sets isCourseHoveredReference to true.
        // Example return: undefined.

        isCourseHoveredReference.current = true;
    };

    const handleCourseMouseLeave = () => {
        // Resumes automatic advancement of the courses carousel when hover ends.
        // Parameters: None.
        // Returns: undefined - Updates the hover reference.
        // Example return: undefined.

        isCourseHoveredReference.current = false;
    };

    useEffect(() => {
        // Restores deep links after the lazy page mounts and starts smooth scrolling.
        // No parameters. Returns cleanup, e.g. a function that destroys Lenis.

        const lenis = new Lenis();
        const target = document.getElementById(window.location.hash.slice(1));

        let animationFrameId = null;

        if(target) target.scrollIntoView();

        const handleRaf = (time) => {
            // Drives Lenis smooth scrolling on each browser animation frame.
            // Parameters: time (number) - High-resolution animation frame timestamp.
            // Returns: undefined - Updates Lenis scroll interpolation.
            // Example return: undefined.

            lenis.raf(time);
            animationFrameId = requestAnimationFrame(handleRaf);
        };

        animationFrameId = requestAnimationFrame(handleRaf);

        return () => {
            // Stops the scroll loop on unmount. No parameters, returns undefined.

            if(animationFrameId) cancelAnimationFrame(animationFrameId);

            lenis.destroy();
        };
    }, []);

    useEffect(() => {
        const updateLogoSliderDimensions = () => {
            // Measures a single set of accreditation logos so the infinite track wraps seamlessly.
            // Parameters: None.
            // Returns: undefined - Caches measured width to logoSliderSingleSetWidthReference.
            // Example return: undefined.

            if(logoSliderFirstSetReference.current) {
                const measuredWidth = logoSliderFirstSetReference.current.getBoundingClientRect().width;

                if(measuredWidth > 0) {
                    logoSliderSingleSetWidthReference.current = measuredWidth;
                    logoSliderPositionReference.current = logoSliderPositionReference.current % measuredWidth;
                }
            }
        };

        updateLogoSliderDimensions();
        window.addEventListener("resize", updateLogoSliderDimensions);

        const updateLogoSliderFrame = () => {
            // Translates the grayscale accreditation logo marquee with smooth hover deceleration.
            // Parameters: None.
            // Returns: undefined - Applies translate3d transform to logoSliderTrackReference.
            // Example return: undefined.

            const targetVelocity = isLogoSliderHoveredReference.current ? 0.0 : LOGO_SLIDER_NORMAL_VELOCITY_PIXELS;
            const velocityDelta = targetVelocity - logoSliderVelocityReference.current;
            const accelerationFactor = isLogoSliderHoveredReference.current ? LOGO_SLIDER_DECELERATION_FACTOR : LOGO_SLIDER_ACCELERATION_FACTOR;

            logoSliderVelocityReference.current += velocityDelta * accelerationFactor;
            logoSliderPositionReference.current += logoSliderVelocityReference.current;

            if(logoSliderPositionReference.current >= logoSliderSingleSetWidthReference.current) {
                logoSliderPositionReference.current -= logoSliderSingleSetWidthReference.current;
            }

            if(logoSliderTrackReference.current) {
                const translationX = logoSliderPositionReference.current - logoSliderSingleSetWidthReference.current;

                logoSliderTrackReference.current.style.transform = `translate3d(${translationX}px, 0, 0)`;
            }

            logoSliderAnimationFrameReference.current = requestAnimationFrame(updateLogoSliderFrame);
        };

        logoSliderAnimationFrameReference.current = requestAnimationFrame(updateLogoSliderFrame);

        return () => {
            window.removeEventListener("resize", updateLogoSliderDimensions);

            if(logoSliderAnimationFrameReference.current) cancelAnimationFrame(logoSliderAnimationFrameReference.current);
        };
    }, []);

    useEffect(() => {
        courseLastTimestampReference.current = performance.now();

        const updateCourseFrame = (currentTimestamp) => {
            // Drives the navigation progress border and automatic cycling for the accredited courses carousel.
            // Parameters: currentTimestamp (number) - High-resolution animation frame timestamp.
            // Returns: undefined - Updates the progress border and active course.
            // Example return: undefined.

            const deltaMilliseconds = currentTimestamp - courseLastTimestampReference.current;

            courseLastTimestampReference.current = currentTimestamp;

            if(!isCourseHoveredReference.current) {
                courseTimeRemainingReference.current -= deltaMilliseconds;

                if(courseTimeRemainingReference.current <= 0) {
                    resetCourseProgress();
                    setCurrentCourseIndex(previousIndex => (previousIndex + 1) % accreditedTrainingCourses.length);
                }
                else {
                    const remainingPercent = (courseTimeRemainingReference.current / COURSE_CAROUSEL_AUTO_CYCLE_MILLISECONDS) * 100;

                    courseProgressReference.current?.setAttribute("stroke-dashoffset", String(remainingPercent));
                }
            }

            courseAnimationFrameReference.current = requestAnimationFrame(updateCourseFrame);
        };

        courseAnimationFrameReference.current = requestAnimationFrame(updateCourseFrame);

        return () => {
            if(courseAnimationFrameReference.current) cancelAnimationFrame(courseAnimationFrameReference.current);
        };
    }, []);

    const renderAccreditationLogoSlider = () => {
        // Renders the infinite grayscale accreditation logo marquee beneath the hero section.
        // Parameters: None.
        // Returns: JSX.Element - The rendered infinite grayscale logo slider element.
        // Example return: <div className="mt-12 sm:mt-16">...</div>.

        const logoSets = [0, 1, 2, 3];

        return (
            <div className="mt-12 sm:mt-16">
                <p className="mb-4 px-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
                    Accredited &amp; Aligned With South African Regulatory Bodies
                </p>
                <div
                    onMouseEnter={handleLogoSliderMouseEnter}
                    onMouseLeave={handleLogoSliderMouseLeave}
                    className="relative w-full overflow-hidden border-y border-neutral-200 bg-neutral-50 py-6 select-none"
                    style={{
                        maskImage: "linear-gradient(to right, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 14%, rgba(0, 0, 0, 1) 86%, rgba(0, 0, 0, 0) 100%)",
                        WebkitMaskImage: "linear-gradient(to right, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 14%, rgba(0, 0, 0, 1) 86%, rgba(0, 0, 0, 0) 100%)"
                    }}
                >
                    <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-neutral-50 via-neutral-50/80 to-transparent sm:w-40" />
                    <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-neutral-50 via-neutral-50/80 to-transparent sm:w-40" />
                    <div
                        ref={logoSliderTrackReference}
                        className="flex items-center whitespace-nowrap will-change-transform"
                    >
                        {
                            logoSets.map((setIdentifier, setIndex) => (
                                <div
                                    key={`accreditation-set-${setIdentifier}-${setIndex}`}
                                    ref={setIdentifier === 0 ? logoSliderFirstSetReference : null}
                                    className="flex shrink-0 items-center"
                                >
                                    {
                                        accreditationLogos.map((logoItem, logoIndex) => (
                                            <div
                                                key={`${logoItem.name}-${setIdentifier}-${logoIndex}`}
                                                className="group flex shrink-0 items-center"
                                                style={{
                                                    marginRight: `${LOGO_SLIDER_ITEM_SPACING_PIXELS}px`
                                                }}
                                            >
                                                <div className="flex h-20 items-center justify-center rounded-2xl border border-neutral-200/80 bg-white px-6 py-3 shadow-xs transition-all duration-300 group-hover:border-neutral-300 group-hover:shadow-md">
                                                    <img
                                                        src={logoItem.imageSource}
                                                        alt={logoItem.imageAltText}
                                                        title={logoItem.name}
                                                        className="h-12 w-auto max-w-[13rem] object-contain grayscale opacity-70 transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0 sm:h-14"
                                                    />
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
        );
    };

    const renderHero = () => {
        // Introduces Redseal's services and course links. No parameters, returns JSX, e.g. <TrainingHero />.

        return (
            <TrainingHero
                photo="/src/assets/about_inspectors.jpg"
                heading="Safety"
                emphasis="services."
                description="Train your team, check workplace compliance or get a safety file tailored to your site. We work at your premises or our training centre."
                action="Explore courses"
            >
                <a
                    href="#pricelist"
                    title="View the 2026 training price list"
                    className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 transition-colors hover:text-red-200 hover:underline"
                >
                    <FileSpreadsheet className="size-4" />
                    2026 price list
                </a>
            </TrainingHero>
        );
    };

    const renderCoreServicesBento = () => {
        // Renders a compact asymmetric Bento Grid covering Safety Training (In-Premises & External), Consulting, and Safety File Building.
        // Parameters: None.
        // Returns: JSX.Element - The rendered core services Bento Grid section.
        // Example return: <section id="services-overview" className="w-full bg-white py-14">...</section>.

        return (
            <section
                id="services-overview"
                className="scroll-mt-36 w-full bg-white py-14 sm:py-16"
            >
                <div className="mx-auto w-full px-3 min-[360px]:px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 max-w-3xl">
                        <div className="flex items-center gap-2">
                            <span className="h-0.5 w-6 rounded-full bg-red-500" />
                            <h3 className="text-sm font-bold uppercase text-red-500">
                                Our Service Pillars
                            </h3>
                        </div>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
                            Complete <strong className="shimmer-text-red">OHS Solutions</strong> Under One Roof
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div
                            id="training"
                            className="scroll-mt-36 target:ring-2 target:ring-red-500 target:ring-offset-4 group relative flex min-h-[21rem] flex-col justify-between overflow-hidden rounded-3xl bg-neutral-950 p-7 text-white shadow-xl sm:p-8 lg:col-span-7"
                        >
                            <img
                                src="/src/assets/services_snapshot_1.jpg"
                                alt="Redseal accredited workplace safety training"
                                className="absolute inset-0 h-full w-full object-cover opacity-40 transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/25" />
                            <div className="relative z-10 flex items-center justify-between gap-4">
                                <span className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-600/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-red-300 backdrop-blur-md">
                                    <Award className="h-3.5 w-3.5" />
                                    <span>01 • Safety Training</span>
                                </span>
                                <a
                                    href="#courses"
                                    title="View accredited safety training courses"
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-950 transition-transform hover:scale-110"
                                >
                                    <ArrowUpRight className="h-5 w-5" />
                                </a>
                            </div>
                            <div className="relative z-10 mt-8">
                                <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    In-Premises &amp; External Training
                                </h3>
                                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-neutral-300">
                                    21+ accredited courses delivered either on-site at your workplace (Durban 031 travel included) or externally at our fully equipped training centre.
                                </p>
                                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="flex items-start gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                                        <div>
                                            <p className="text-xs font-bold text-white">
                                                In-Premises (On-Site)
                                            </p>
                                            <p className="text-[11px] text-neutral-300">
                                                Tailored to your exact site &amp; equipment
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                                        <div>
                                            <p className="text-xs font-bold text-white">
                                                External Venue
                                            </p>
                                            <p className="text-[11px] text-neutral-300">
                                                Ideal for individuals &amp; small cohorts
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div
                            id="consulting"
                            className="scroll-mt-36 target:ring-2 target:ring-red-500 target:ring-offset-4 flex flex-col justify-between rounded-3xl border border-neutral-200/80 bg-neutral-50 p-7 shadow-xs transition-all duration-300 hover:border-red-300 hover:bg-white hover:shadow-lg sm:p-8 lg:col-span-5"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                        <ShieldCheck className="h-6 w-6" />
                                    </span>
                                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                                        02 • Consulting
                                    </span>
                                </div>
                                <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-neutral-900">
                                    OHS Consulting &amp; Audits
                                </h3>
                                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                                    Independent compliance audits, site inspections, HIRA risk assessments, incident investigations, and OHS Act legal advisory.
                                </p>
                                <div className="mt-5 space-y-2.5">
                                    <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-800">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-red-600" />
                                        <span>Baseline &amp; Statutory Compliance Audits</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-800">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-red-600" />
                                        <span>Contractor Verification &amp; Site Retainers</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-800">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-red-600" />
                                        <span>Incident Investigation &amp; RCAT Support</span>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 border-t border-neutral-200/70 pt-4">
                                <a
                                    href="/contact"
                                    title="Schedule an OHS compliance consultation"
                                    className="inline-flex items-center gap-2 text-sm font-bold text-red-600 transition-colors hover:text-red-700"
                                >
                                    <span>Book a Site Audit</span>
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                        <div
                            id="safety-files"
                            className="scroll-mt-36 target:ring-2 target:ring-red-500 target:ring-offset-4 relative overflow-hidden rounded-3xl bg-neutral-950 p-7 text-white shadow-xl sm:p-8 lg:col-span-12"
                        >
                            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-red-600/20 blur-3xl" />
                            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                                <div className="lg:col-span-7">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                                        <FolderCheck className="h-4 w-4 text-red-500" />
                                        <span>03 • Safety File Building</span>
                                    </span>
                                    <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                        Turnkey Site-Specific Health &amp; Safety Files
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-300 sm:text-base">
                                        Custom-compiled Health &amp; Safety Files aligned with the OHS Act 85 of 1993 and Construction Regulations — indexed and ready for principal contractor and Department of Labour inspection.
                                    </p>
                                </div>
                                <div className="flex flex-col gap-4 lg:col-span-5">
                                    <div className="flex flex-wrap gap-2">
                                        {
                                            [
                                                "Risk Assessments (HIRA)",
                                                "Safe Working Procedures",
                                                "Statutory Appointments",
                                                "Fall Protection Plans",
                                                "Emergency Plans",
                                                "Inspection Registers"
                                            ].map((fileTag, tagIndex) => (
                                                <span
                                                    key={`${fileTag}-${tagIndex}`}
                                                    className="rounded-xl border border-white/10 bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-neutral-200"
                                                >
                                                    {fileTag}
                                                </span>
                                            ))
                                        }
                                    </div>
                                    <div>
                                        <a
                                            href="/contact"
                                            title="Order a custom Health and Safety File from Redseal"
                                            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-bold text-white transition-all hover:bg-red-700 active:scale-95 sm:text-sm"
                                        >
                                            <span>Order a Safety File</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    };

    const renderMostRequestedCourses = () => {
        // Renders the interactive Most Requested Accredited Courses carousel covering all 11 core training courses.
        // Parameters: None.
        // Returns: JSX.Element - The rendered accredited courses carousel section.
        // Example return: <section id="courses" className="w-full border-t...">...</section>.

        return (
            <section
                id="courses"
                className="scroll-mt-36 w-full border-t border-neutral-200/70 bg-white py-14 sm:py-20"
            >
                <div className="mx-auto w-full px-3 min-[360px]:px-4 sm:px-6 lg:px-8">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-2">
                                <span className="h-0.5 w-6 rounded-full bg-red-500" />
                                <h3 className="text-sm font-bold uppercase text-red-500">
                                    Featured Programmes
                                </h3>
                            </div>
                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
                                Most Requested <strong className="shimmer-text-red">Accredited Courses</strong>
                            </h2>
                        </div>
                        <div className="relative flex h-12 w-27 items-center justify-center gap-1.5 rounded-full bg-white shadow-sm">
                            <svg
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0"
                                width="108"
                                height="48"
                                viewBox="0 0 108 48"
                            >
                                <path
                                    d="M54 1 H84 A23 23 0 0 1 84 47 H24 A23 23 0 0 1 24 1 Z"
                                    className="stroke-neutral-200"
                                    strokeWidth="2"
                                    fill="none"
                                />
                                <path
                                    ref={courseProgressReference}
                                    d="M54 1 H84 A23 23 0 0 1 84 47 H24 A23 23 0 0 1 24 1 Z"
                                    className="stroke-red-600"
                                    strokeWidth="2"
                                    fill="none"
                                    pathLength="100"
                                    strokeDasharray="100"
                                    strokeDashoffset="100"
                                />
                            </svg>
                            <button
                                type="button"
                                onClick={handlePreviousCourse}
                                title="Previous accredited course"
                                className="relative flex size-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-500 active:scale-95"
                            >
                                <ChevronLeft className="size-5" />
                            </button>
                            <span
                                aria-hidden="true"
                                className="h-5 w-px bg-neutral-200"
                            />
                            <button
                                type="button"
                                onClick={handleNextCourse}
                                title="Next accredited course"
                                className="relative flex size-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-500 active:scale-95"
                            >
                                <ChevronRight className="size-5" />
                            </button>
                        </div>
                    </div>
                    <div className="mb-6 flex flex-wrap gap-2">
                        {
                            accreditedTrainingCourses.map((courseItem, courseIndex) => {
                                const isSelected = currentCourseIndex === courseIndex;

                                return (
                                    <button
                                        key={`${courseItem.id}-${courseIndex}`}
                                        type="button"
                                        title={`View details for ${courseItem.title}`}
                                        onClick={() => handleSelectCourse(courseIndex)}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${isSelected ? "bg-neutral-950 text-white shadow-sm" : "border border-neutral-300 bg-white text-neutral-800 hover:border-red-500 hover:text-red-600"}`}
                                    >
                                        <span>{courseItem.shortLabel}</span>
                                    </button>
                                );
                            })
                        }
                    </div>
                    <div
                        onMouseEnter={handleCourseMouseEnter}
                        onMouseLeave={handleCourseMouseLeave}
                        className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-950 shadow-xl"
                    >
                        <div
                            className="flex transition-transform duration-700 ease-in-out"
                            style={{
                                transform: `translateX(-${currentCourseIndex * 100}%)`
                            }}
                        >
                            {
                                accreditedTrainingCourses.map((courseItem, courseIndex) => (
                                    <div
                                        key={`course-slide-${courseItem.id}-${courseIndex}`}
                                        className="grid w-full min-w-full flex-shrink-0 grid-cols-1 lg:grid-cols-12"
                                    >
                                        <div className="relative h-64 overflow-hidden sm:h-80 lg:col-span-5 lg:h-auto">
                                            <img
                                                src={courseItem.image}
                                                alt={courseItem.imageAltText}
                                                className="h-full w-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-neutral-950/60" />
                                            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/20 bg-neutral-950/80 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                                                <Clock className="h-3.5 w-3.5 text-red-500" />
                                                <span>{courseItem.duration}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col justify-between p-6 text-white sm:p-8 lg:col-span-7 lg:p-10">
                                            <div>
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-red-400">
                                                        <courseItem.Icon className="h-3.5 w-3.5" />
                                                        <span>In-Premises &amp; External</span>
                                                    </span>
                                                    <div>
                                                        <span className="text-2xl font-black text-white sm:text-3xl">
                                                            {formatPrice(courseItem.price)}
                                                        </span>
                                                        <span className="ml-1.5 text-xs font-medium text-neutral-400">
                                                            / person
                                                        </span>
                                                    </div>
                                                </div>
                                                <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                                    {courseItem.title}
                                                </h3>
                                                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                                                    {courseItem.details || courseItem.description}
                                                </p>
                                                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-red-400">
                                                    What the course offers:
                                                </p>
                                                <ol className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                    {
                                                        courseItem.modules.map((moduleItem, moduleIndex) => (
                                                            <li
                                                                key={`${courseItem.id}-module-${moduleIndex}`}
                                                                className="flex items-start gap-2 text-xs leading-relaxed text-neutral-200"
                                                            >
                                                                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-600/25 text-[10px] font-bold text-red-400">
                                                                    {moduleIndex + 1}
                                                                </span>
                                                                <span>{moduleItem}</span>
                                                            </li>
                                                        ))
                                                    }
                                                </ol>
                                                <p className="mt-2 text-xs italic text-neutral-400">
                                                    {courseItem.moreNote}
                                                </p>
                                            </div>
                                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                                                <span className="text-xs font-medium text-neutral-400">
                                                    {courseItem.priceNote}
                                                </span>
                                                <a
                                                    href={`/bookings?course=${courseItem.id}`}
                                                    title={`Book ${courseItem.title}`}
                                                    className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-bold text-white shadow-md shadow-red-600/30 transition-all hover:bg-red-700 active:scale-95 sm:text-sm"
                                                >
                                                    <span>Book {courseItem.shortLabel}</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>
            </section>
        );
    };

    const renderCourseRow = courseRow => {
        // Links a price list entry directly to its booking panel.
        // Parameters: courseRow (object) - A course from the shared training catalogue.
        // Returns: JSX.Element - The course name, duration and price.
        // Example return: <a href="/bookings?course=hira">...</a>.

        return (
            <a
                key={courseRow.id}
                href={`/bookings?course=${courseRow.id}`}
                title={`Book ${courseRow.title}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-neutral-900/70 px-4 py-3.5 transition-colors hover:border-red-500/40 hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-red-500 sm:px-5"
            >
                <div className="min-w-0">
                    <p className="text-sm font-bold text-white sm:text-base">
                        {courseRow.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-400">
                        <Clock className="h-3.5 w-3.5 text-red-500" />
                        <span className="capitalize">{courseRow.duration}</span>
                    </p>
                </div>
                <span className="flex shrink-0 items-center gap-2">
                    <span className="rounded-xl bg-white/10 px-3.5 py-1.5 text-sm font-extrabold text-white">
                        {formatPrice(courseRow.price)}
                    </span>
                    <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 text-neutral-400 transition duration-200 group-hover:text-red-500 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                    />
                </span>
            </a>
        );
    };

    const renderCoursePricelist = () => {
        // Renders the compact dark Course List pricelist with all 21 courses and Durban travel note.
        // Parameters: None.
        // Returns: JSX.Element - The rendered 2026 course pricelist section.
        // Example return: <section id="pricelist" className="my-10 w-full bg-black py-16 text-white">...</section>.

        return (
            <section
                id="pricelist"
                className="scroll-mt-36 my-10 w-full bg-black py-16 text-white"
            >
                <div className="mx-auto w-full px-3 min-[360px]:px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-2">
                                <span className="h-0.5 w-6 rounded-full bg-red-500" />
                                <h3 className="text-sm font-bold uppercase text-red-500">
                                    2026 March Updated Course List
                                </h3>
                            </div>
                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                                On-Site Short Course <strong className="shimmer-text-red">Pricelist</strong>
                            </h2>
                        </div>
                        <a
                            href="/bookings"
                            title="Request a group training quote from Redseal"
                            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-bold text-white transition-all hover:bg-red-700 active:scale-95 sm:text-sm"
                        >
                            <span>Request Group Quote</span>
                            <ArrowRight className="h-4 w-4" />
                        </a>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {trainingCourses.map(renderCourseRow)}
                    </div>
                    <div className="mt-6 flex items-start gap-3.5 rounded-2xl border border-red-500/25 bg-neutral-900/90 p-5">
                        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                        <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
                            <strong className="font-bold text-white">Note:</strong> The above prices include travel costs within the Durban (031) area. Outside the Durban (031) area, a negotiated and agreed travel cost will be charged based on the client&apos;s requirements.
                        </p>
                    </div>
                </div>
            </section>
        );
    };

    const renderServicesCTA = () => {
        // Renders the bottom call-to-action banner prompting visitors to book training or contact Redseal.
        // Parameters: None.
        // Returns: JSX.Element - The rendered services CTA banner section.
        // Example return: <section className="w-full bg-white py-12 sm:py-16">...</section>.

        return (
            <section className="w-full bg-white py-12 sm:py-16">
                <div className="mx-auto w-full px-3 min-[360px]:px-4 sm:px-6 lg:px-8">
                    <div className="relative overflow-hidden rounded-3xl bg-neutral-950 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16">
                        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-red-800/15 blur-3xl" />
                        <div className="relative z-10 mx-auto max-w-4xl text-center">
                            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                                <span>Zero Harm Workplace Safety</span>
                            </span>
                            <h2 className="mt-5 text-2xl font-black tracking-tight leading-tight text-white min-[360px]:text-3xl sm:text-4xl lg:text-5xl">
                                Ready to Elevate Your Workplace Compliance?
                            </h2>
                            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                                Schedule accredited in-premises or external training, an independent OHS compliance audit, or a turnkey site safety file with Redseal today.
                            </p>
                            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                                <a
                                    href="/bookings"
                                    title="Book accredited safety training or consulting with Redseal"
                                    className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition-all hover:bg-red-700 active:scale-95 sm:w-auto sm:text-base"
                                >
                                    <Calendar className="h-5 w-5" />
                                    <span>Book Now</span>
                                </a>
                                <a
                                    href={companyDetails.phoneLink}
                                    title={`Call Redseal Safety Authority on ${companyDetails.phone}`}
                                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-8 py-4 text-sm font-semibold text-white transition-all hover:border-white/40 hover:bg-white/10 active:scale-95 sm:w-auto sm:text-base"
                                >
                                    <Phone className="h-5 w-5" />
                                    <span>Call {companyDetails.phone}</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    };

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <TopNavigation />
            <main className="flex-1 overflow-x-hidden">
                {renderHero()}
                {renderAccreditationLogoSlider()}
                {renderCoreServicesBento()}
                {renderMostRequestedCourses()}
                {renderCoursePricelist()}
                {renderServicesCTA()}
            </main>
            <Footer />
        </div>
    );
}

export default Services;
