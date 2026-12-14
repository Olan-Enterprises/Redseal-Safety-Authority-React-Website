import { ArrowDown } from "lucide-react";

import "./TrainingHero.css";

function TrainingHero({ photo, heading, emphasis, description, action, children }) {
    return (
        <header className="training-hero relative isolate overflow-hidden bg-neutral-950 text-white">
            <img
                src={photo}
                alt=""
                fetchPriority="high"
                className="training-hero-photo absolute inset-y-0 right-0 -z-20 h-full object-cover"
            />
            <div className="booking-container py-10 sm:py-12 lg:py-14">
                <div className="training-intro">
                    <p className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-white uppercase">
                        <span className="h-0.5 w-8 rounded-full bg-red-500" />
                        Redseal Safety Authority
                    </p>
                    <h1 className="my-4 text-[clamp(2.8rem,5.7vw,5.5rem)] leading-[1.08] font-bold tracking-[-0.055em]">
                        {heading} <strong className="text-[1.14em] text-red-400">{emphasis}</strong>
                    </h1>
                    <p className="max-w-[min(46vw,32rem)] text-base leading-relaxed text-neutral-200 max-lg:max-w-none sm:text-lg">
                        {description}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-4 sm:gap-x-6">
                        <a
                            href="#courses"
                            title="Browse accredited safety training courses"
                            className="booking-primary text-sm"
                        >
                            {action}
                            <ArrowDown className="size-4" />
                        </a>
                        {children}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default TrainingHero;
