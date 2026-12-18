"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Logo from "../ui/Logo";

interface AuthHeaderProps {
  title: string;
  description: string;
}

export function AuthHeader({ title, description }: AuthHeaderProps) {
  return (
    <div className="mb-8 text-center">
      {/* <Logo /> */}

      <h1
        className="text-2xl font-bold tracking-tight text-heading"
      >
        {title}
      </h1>
      <p
        className="mt-2 text-md text-paragraph"
      >
        {description}
      </p>
    </div>
  );
}
