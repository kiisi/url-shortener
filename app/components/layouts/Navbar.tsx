import { sourGummy } from "@/app/fonts";
import { cn } from "@/utils";
import Link from "next/link";

export default function Navbar() {
    return (
        <nav className="fixed top-0 z-50 w-full border-b border-zinc-200 bg-white/90 backdrop-blur-xl w-full">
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
                <ul className="font-medium flex items-center gap-1 sm:gap-4">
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
            </div>
        </nav>
    )
}