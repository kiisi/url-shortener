"use client";

import Navbar from "./components/layouts/Navbar";
import Hero from "./components/home/Hero";
import Footer from "./components/layouts/Footer";
import Features from "./components/home/Features";
import FAQs from "./components/home/Faqs";
import FeatureShowcase from "./components/home/FeatureShowcase";
import HeroShortener from "./components/home/HeroUrlShortener";
import RecentLinks from "./components/home/RecentLinks";


export default function Home() {

  return (
    <>
      <Navbar />
      <Hero />
      <HeroShortener />
      <RecentLinks />
      {/* RECENT LINKS */}
      <div className="w-full max-w-[1200px] mx-auto -pt-[80px] pb-[40px] px-6">
        <div></div>
      </div>
      <Features />
      <FeatureShowcase />
      <FAQs />
      <Footer />
    </>
  );
}
