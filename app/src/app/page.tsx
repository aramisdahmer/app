"use client";

import { useEffect } from "react";
import Header from "@/components/Header";
import Ticker from "@/components/Ticker";
import Hero from "@/components/Hero";
import Solutions from "@/components/Solutions";
import AssetCarousel from "@/components/AssetCarousel";
import Simulator from "@/components/Simulator";
import Planner from "@/components/Planner";
import Insights from "@/components/Insights";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/Footer";

export default function Home() {
  useEffect(() => {
    // Native intersection observer for elegant scroll reveal animations
    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.15,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    
    // Select all elements that should reveal on scroll
    const revealElements = document.querySelectorAll(".reveal-on-scroll");
    revealElements.forEach((el) => observer.observe(el));

    return () => {
      revealElements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-luxury-navy text-slate-100 overflow-x-hidden selection:bg-luxury-gold selection:text-luxury-navy">
      {/* Navigation & Market Feed */}
      <Header />
      <Ticker />

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <div className="reveal-on-scroll">
          <Hero />
        </div>

        {/* Portfolio of Solutions */}
        <div className="reveal-on-scroll">
          <Solutions />
        </div>

        {/* 3D Asset Showcase Carousel */}
        <div className="reveal-on-scroll">
          <AssetCarousel />
        </div>

        {/* Compound Interest Simulator */}
        <div className="reveal-on-scroll">
          <Simulator />
        </div>

        {/* Goal Match Planner & Lead Capture */}
        <div className="reveal-on-scroll">
          <Planner />
        </div>

        {/* Insights & Blog Section */}
        <div className="reveal-on-scroll">
          <Insights />
        </div>
      </main>

      {/* Floating Elements & Footer */}
      <WhatsAppButton />
      <Footer />
    </div>
  );
}
