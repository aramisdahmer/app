"use client";

import { useState, useEffect } from "react";
import { Menu, X, Landmark, Calendar } from "lucide-react";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-luxury-navy/80 backdrop-blur-md border-b border-luxury-border py-4"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="flex items-center space-x-3 cursor-pointer group"
          onClick={() => scrollToSection("home")}
        >
          <Landmark className="h-8 w-8 text-luxury-gold transition-transform duration-500 group-hover:rotate-12" />
          <div className="flex flex-col">
            <span className="font-serif text-lg tracking-widest font-semibold text-white uppercase group-hover:text-luxury-gold transition-colors duration-300">
              Aramis Dammer
            </span>
            <span className="text-[9px] tracking-[0.25em] text-luxury-accent uppercase font-sans">
              Private Wealth Management
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {[
            { name: "Início", id: "home" },
            { name: "Soluções", id: "solucoes" },
            { name: "Simulador", id: "simulador" },
            { name: "Planejador", id: "planejador" },
            { name: "Insights", id: "insights" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="text-sm font-medium text-slate-300 hover:text-luxury-gold transition-colors duration-300 cursor-pointer relative py-1 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-luxury-gold after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-left"
            >
              {item.name}
            </button>
          ))}
        </nav>

        {/* CTA Desktop */}
        <div className="hidden md:block">
          <button
            onClick={() => scrollToSection("planejador")}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-full border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-navy transition-all duration-300 font-semibold text-sm cursor-pointer shadow-md hover:shadow-luxury-gold/25"
          >
            <Calendar className="h-4 w-4" />
            <span>Diagnóstico Patrimonial</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-slate-300 hover:text-luxury-gold transition-colors cursor-pointer"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      <div
        className={`md:hidden fixed inset-y-0 right-0 z-40 w-72 bg-luxury-dark/95 backdrop-blur-lg border-l border-luxury-border p-6 shadow-2xl transition-transform duration-500 transform ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center mb-8 border-b border-luxury-border pb-6">
          <div className="flex items-center space-x-2">
            <Landmark className="h-6 w-6 text-luxury-gold" />
            <span className="font-serif text-md tracking-wider font-semibold text-white uppercase">
              Aramis Dammer
            </span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex flex-col space-y-6">
          {[
            { name: "Início", id: "home" },
            { name: "Soluções", id: "solucoes" },
            { name: "Simulador", id: "simulador" },
            { name: "Planejador", id: "planejador" },
            { name: "Insights", id: "insights" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="text-left text-base font-medium text-slate-300 hover:text-luxury-gold transition-colors py-2 border-b border-slate-800/40 cursor-pointer"
            >
              {item.name}
            </button>
          ))}

          <button
            onClick={() => scrollToSection("planejador")}
            className="flex items-center justify-center space-x-2 w-full mt-4 px-5 py-3 rounded-full border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-navy transition-all duration-300 font-semibold text-sm cursor-pointer"
          >
            <Calendar className="h-4 w-4" />
            <span>Diagnóstico Patrimonial</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
