"use client";

import { useEffect, useState } from "react";

export default function WhatsAppButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 group flex items-center">
      {/* Tooltip */}
      <span className="hidden sm:inline-block mr-3 px-3 py-1.5 rounded-lg bg-luxury-dark/90 text-[10px] tracking-wider text-luxury-gold uppercase font-semibold border border-luxury-border opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-xl backdrop-blur-sm">
        Falar com Consultor
      </span>

      <a
        href="https://wa.me/5511999999999?text=Ola%20Aramis%20Dammer%20Private%20Office%2C%20gostaria%20de%20agendar%20uma%20reuniao."
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex items-center justify-center w-14 h-14 bg-emerald-600 hover:bg-emerald-500 rounded-full text-white shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Falar pelo WhatsApp"
      >
        {/* Pulsing ring */}
        <span className="absolute inset-0 rounded-full bg-emerald-600/30 animate-ping pointer-events-none" />

        {/* WhatsApp SVG Path */}
        <svg
          className="w-7 h-7 fill-current"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.48.002 9.932-4.413 9.935-9.847.001-2.633-1.02-5.107-2.875-6.965C16.47 1.936 14.004.915 11.4.914c-5.485 0-9.94 4.416-9.943 9.851-.001 1.924.498 3.8 1.448 5.4l-.999 3.649 3.741-.98zm11.387-5.464c-.301-.15-1.78-.879-2.056-.979-.275-.1-.476-.15-.676.15-.2.3-.777.979-.953 1.179-.176.2-.351.224-.652.075-1.04-.522-1.848-.917-2.571-1.561-.615-.548-1.027-1.223-1.147-1.423-.12-.2-.013-.309.088-.408.09-.09.2-.233.3-.35.1-.117.133-.2.2-.333.067-.133.033-.25-.017-.35-.05-.1-.476-1.146-.652-1.571-.171-.413-.343-.357-.476-.364-.121-.006-.26-.008-.4-.008-.14 0-.368.052-.56.262-.193.21-1.738 1.696-1.738 4.135 0 2.44 1.777 4.795 2.027 5.13.25.337 3.5 5.343 8.48 7.49 1.185.51 2.11.815 2.833 1.043 1.19.379 2.273.325 3.129.197.954-.142 2.936-1.2 3.351-2.356.414-1.156.414-2.149.29-2.355-.123-.207-.373-.307-.674-.457z" />
        </svg>
      </a>
    </div>
  );
}
