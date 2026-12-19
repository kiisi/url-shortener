import { geistSans, plusJakartaSans } from "@/app/fonts";
import { ShortenUrlFormValues } from "@/types/link";
import { cn } from "@/utils";
import { shortenUrlSchema } from "@/validation/shortenUrlSchema";
import { useFormik } from "formik";
import { useState } from "react";
import ButtonRadial from "../ui/button-radial";
import { ArrowRight, Check, Copy, Edit3, ExternalLink, LinkIcon, LoaderCircle, QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function Hero() {

    const router = useRouter()

    return (
        <div className={cn("w-full max-w-[1200px] mx-auto pt-[120px] pb-[120px] px-6", geistSans.className)}>
            <div>
                <p className="text-center text-[14px] lg:text-[16px] text-primary font-medium mb-4">
                    Link shortening & sharing for everyone
                </p>
                <h1
                    className={cn(
                        "max-w-max text-[36px] sm:text-[42px] md:text-[62px] lg:text-[72px] font-normal mb-6 leading-[120%] mx-auto text-center tracking-tight text-[#1b1718]",
                        geistSans.className,
                    )}
                >
                    Shorten cleanly <br /> Share beautifully.{" "}
                    <span className="text-primary relative">
                        <StarIcon />
                    </span>
                </h1>
                <p className="w-full max-w-[580px] leading-relaxed lg:text-[18px] text-center mx-auto mb-6 text-zinc-600">
                    Transform long URLs into clean, shareable links for social media,
                    presentations, and everywhere else instantly.
                </p>
                <div className="w-full mx-auto max-w-[280px]">
                    <ButtonRadial
                        className="rounded-full"
                        onClick={() => {
                            document.getElementById("url-shortener")?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                            })
                        }}
                    >
                        Get Started
                    </ButtonRadial>
                    {/* <div className="mt-6 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-[#3964FE]/5 via-white to-[#3964FE]/10 p-4 sm:p-6">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div className=" items-start gap-3 sm:gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3964FE] text-white">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-5 w-5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={1.8}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M13 10V3L4 14h7v7l9-11h-7z"
                                            />
                                        </svg>
                                    </div>
                                    <h3 className="text-md font-semibold text-gray-900">
                                        Explore the full app
                                    </h3>
                                </div>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                                    Sign in to access powerful features like{" "}
                                    <span className="font-medium text-gray-900">
                                        link analytics
                                    </span>
                                    ,{" "}
                                    <span className="font-medium text-gray-900">
                                        custom aliases
                                    </span>
                                    ,{" "}
                                    <span className="font-medium text-gray-900">
                                        QR codes
                                    </span>
                                    , and{" "}
                                    <span className="font-medium text-gray-900">
                                        link management
                                    </span>
                                    .
                                </p>
                            </div>

                            <button
                                onClick={() => router.push('/login')}
                                className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 whitespace-nowrap leading-[100%] cursor-pointer">
                                Sign In
                            </button>
                        </div>
                    </div> */}
                </div>


            </div >
        </div >
    )
}

const StarIcon = () => {

    return (
        <svg
            viewBox="0 0 33 33"
            xmlns="http://www.w3.org/2000/svg"
            className="w-[24px] h-[24px] mdup:w-[33px] mdup:h-[33px] fill-primary absolute -top-[2px] right-[-20px] absolute"
        >
            <path d="M20.883 6.703a.586.586 0 0 1-.258-.516c0-.193.064-.322.258-.45l3.867-1.612L26.297.322c.129-.193.322-.322.515-.322.194 0 .323.129.452.322l1.611 3.803 3.803 1.611c.193.13.322.258.322.452 0 .193-.129.386-.322.515L28.875 8.25l-1.611 3.867c-.13.193-.258.258-.451.258a.586.586 0 0 1-.516-.258L24.75 8.25l-3.867-1.547Zm11.795 19.658c.193.13.322.258.322.451 0 .194-.129.387-.322.516l-3.803 1.547-1.611 3.867c-.13.194-.258.258-.451.258a.586.586 0 0 1-.516-.258l-1.547-3.867-3.867-1.547a.586.586 0 0 1-.258-.515c0-.194.064-.323.258-.452l3.867-1.611 1.547-3.803c.129-.193.322-.322.515-.322.194 0 .323.129.452.322l1.611 3.803 3.803 1.611ZM24.75 16.5c0 .645-.387 1.16-.902 1.418L17.08 21.27l-3.351 6.767a1.503 1.503 0 0 1-1.354.838c-.645 0-1.16-.322-1.418-.838L7.605 21.27.838 17.918C.322 17.66 0 17.145 0 16.5c0-.58.322-1.096.838-1.354l6.767-3.351 3.352-6.768c.516-1.095 2.256-1.095 2.771 0l3.352 6.768 6.768 3.351c.515.258.902.774.902 1.354Zm-9.475 2.256 4.448-2.256-4.448-2.191a1.277 1.277 0 0 1-.709-.71l-2.191-4.447-2.256 4.448c-.129.322-.387.58-.709.709L4.963 16.5l4.447 2.256c.322.129.58.387.71.709l2.255 4.447 2.191-4.447c.13-.322.387-.58.71-.71Z"></path>
        </svg>
    )
}
