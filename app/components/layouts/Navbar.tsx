import { sourGummy } from "@/app/fonts";
import { cn } from "@/utils";
import Link from "next/link";
import { useEffect, useState } from "react";

const navLinks = [
    { label: "Analytics", href: "/analytics" },
    { label: "Pricing", href: "/pricing" },
    { label: "Login", href: "/login" },
];

export default function Navbar() {

    const [isOpen, setIsOpen] = useState(false);

    // Close sidebar with Escape and prevent background scrolling
    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false);
        };

        // document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleEscape);

        return () => {
            // document.body.style.overflow = "";
            window.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    return (
        <>
            <nav className="fixed top-0 z-50 w-full border-b border-zinc-100 bg-white/90 backdrop-blur-xl w-full">
                <div className="w-full max-w-[1200px] mx-auto py-2.5 px-6 flex justify-between">
                    <figure>
                        <h1
                            className={cn(
                                "leading-[100%] font-bold text-[28px]",
                                sourGummy.className,
                            )}
                        >
                            <span className="text-[#3964fe]">Mini</span>Url
                        </h1>
                    </figure>
                    <ul className="hidden md:flex font-medium items-center gap-1 sm:gap-4">
                        <li>
                            <Link
                                href="/analytics"
                                className="rounded-[4px] px-3 py-1.5 hover:bg-[#f5f5f4]"
                            >
                                Analytics
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/pricing"
                                className="rounded-[4px] px-3 py-1.5 hover:bg-[#f5f5f4]"
                            >
                                Pricing
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/login"
                                className="rounded-[4px] px-3 py-1.5 hover:bg-[#f5f5f4]"
                            >
                                Login
                            </Link>
                        </li>
                    </ul>
                    {/* Mobile hamburger */}
                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label="Open navigation menu"
                        aria-expanded={isOpen}
                        aria-controls="mobile-navigation"
                        className="cursor-pointer flex size-10 items-center justify-center rounded-full transition-colors hover:bg-zinc-100 md:hidden"
                    >
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M4 7h16M4 12h16M4 17h16" />
                        </svg>
                    </button>
                </div>
            </nav>
            <MobileSidebar
                isOpen={isOpen}
                setIsOpen={setIsOpen}
            />
        </>
    )
}

function MobileSidebar({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (isOpen: boolean) => void }) {
    return (
        <div
            className={cn(
                "fixed inset-0 z-50 md:hidden",
                "transition-[visibility] duration-300",
                isOpen ? "visible" : "invisible delay-300",
            )}
            onClick={() => setIsOpen(false)}
            aria-hidden={!isOpen}
        >
            {/* Blurred backdrop */}
            <div
                className={cn(
                    "absolute inset-0 bg-black/40 backdrop-blur-sm",
                    "transition-opacity duration-300",
                    isOpen ? "opacity-100" : "opacity-0",
                )}
            />

            {/* Sidebar */}
            <aside
                id="mobile-navigation"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
                onClick={(e) => e.stopPropagation()}
                className={cn(
                    "absolute left-0 top-0 flex h-dvh w-[280px] max-w-[calc(100vw-64px)] flex-col",
                    "border-r border-zinc-100 bg-white shadow-2xl",
                    "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isOpen ? "translate-x-0" : "-translate-x-full",
                )}
            >
                {/* Sidebar header */}
                <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-5">
                    <figure>
                        <h1
                            className={cn(
                                "leading-[100%] font-bold text-[28px]",
                                sourGummy.className,
                            )}
                        >
                            <span className="text-[#3964fe]">Mini</span>Url
                        </h1>
                    </figure>
                </div>

                {/* Sidebar navigation */}
                <div className="flex-1 overflow-y-auto py-5">
                    <ul className="space-y-2">
                        {navLinks.map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    tabIndex={isOpen ? 0 : -1}
                                    className="flex items-center justify-between py-3 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 active:bg-zinc-100 hover:text-[#3964fe] px-4"
                                >
                                    {item.label}

                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        aria-hidden="true"
                                    >
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Sidebar footer */}
                <div className="border-t border-zinc-100 px-5 py-4">
                    <p className="text-xs text-zinc-400">
                        MiniUrl · Shorten links, simplify sharing.
                    </p>
                </div>

                {/* Animated close button */}
                <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close navigation menu"
                    tabIndex={isOpen ? 0 : -1}
                    className={cn(
                        "absolute left-[calc(100%+16px)] top-4 flex size-11 items-center justify-center rounded-full bg-white text-zinc-800 shadow-lg",
                        "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                        isOpen
                            ? "scale-100 opacity-100 delay-250"
                            : "pointer-events-none scale-0 opacity-0 delay-0",
                    )}
                >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="m18 6-12 12M6 6l12 12" />
                    </svg>
                </button>
            </aside>
        </div>
    )
}