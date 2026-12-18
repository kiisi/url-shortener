"use client";

import Navbar from "./components/layouts/Navbar";
import Footer from "./components/layouts/Footer";
import Features from "./components/home/Features";
import FAQs from "./components/home/Faqs";
import FeatureShowcase from "./components/home/FeatureShowcase";
import HeroShortener from "./components/home/HeroShortener";
import RecentLinks from "./components/home/RecentLinks";
import Hero from "./components/home/HeroNew";


export default function Home() {

  return (
    <>
      <Navbar />
      <Hero />
      <HeroShortener />
      <RecentLinks />
      <FeatureShowcase />
      <FAQs />
      <Footer />
    </>
  );
}
