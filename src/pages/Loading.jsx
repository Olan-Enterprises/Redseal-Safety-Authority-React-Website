import redsealLogo from "../assets/RedSeal Logo Transparent.png";

import "./Loading.css";

function Loading() {
    return (
        <div
            role="status"
            className="loading-screen fixed inset-0 z-[9999] grid place-items-center overflow-auto bg-white p-6"
        >
            <div
                aria-hidden="true"
                className="flex flex-col items-center text-center font-bold text-neutral-500"
            >
                <img
                    src={redsealLogo}
                    alt=""
                    className="size-[min(34vh,170px)] object-contain"
                />
                <p className="mt-6 text-xl leading-tight sm:text-[28px]">
                    RedSeal Safety Authority (Pty) Ltd
                </p>
                <p className="text-base leading-tight sm:text-[22px]">
                    Subject Matter Experts
                </p>
                <div className="mt-10 size-16 rounded-full border-4 border-transparent border-t-[#ff0000] motion-safe:animate-spin" />
            </div>
            <span className="sr-only">Loading page</span>
        </div>
    );
}

export default Loading;
