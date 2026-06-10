"use client";

import { ArrowRight, ShieldCheck, TrendingUp, Compass } from "lucide-react";

export default function Hero() {
  const handleStartDiagnostico = () => {
    const element = document.getElementById("planejador");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLearnMore = () => {
    const element = document.getElementById("solucoes");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-[90vh] flex items-center justify-center pt-12 pb-24 overflow-hidden"
    >
      {/* Sophisticated Background Effects */}
      <div className="absolute inset-0 bg-luxury-navy z-0" />
      
      {/* Decorative Grid Overlay */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#c5a880_1px,transparent_1px),linear-gradient(to_bottom,#c5a880_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] z-0" />
      
      {/* Ambient radial glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-luxury-gold/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-luxury-navy-light/45 blur-[150px] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 w-full text-center">
        {/* Subtle Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full glass-panel border border-luxury-gold/25 mb-8 animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold" />
          <span className="text-[10px] tracking-[0.25em] text-luxury-accent uppercase font-semibold font-sans">
            Aramis Dammer · Private Office
          </span>
        </div>

        {/* High Impact Headline */}
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light text-white tracking-wide leading-[1.15] max-w-5xl mx-auto">
          Arquitetura Patrimonial para as{" "}
          <span className="gold-gradient-text font-normal italic">Próximas Gerações</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-8 text-base sm:text-lg md:text-xl text-slate-400 font-light tracking-wide max-w-3xl mx-auto leading-relaxed">
          Estruturação financeira avançada e Wealth Management com foco em
          blindagem jurídica, sucessão familiar e alocação global de ativos. A
          sofisticação que seu legado exige.
        </p>

        {/* CTAs */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6">
          <button
            onClick={handleStartDiagnostico}
            className="w-full sm:w-auto px-8 py-4 rounded-full gold-gradient-bg text-luxury-navy font-bold text-sm tracking-widest uppercase hover:opacity-90 transition-all duration-300 shadow-lg glow-gold hover:-translate-y-0.5 cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Agendar Diagnóstico Patrimonial</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          
          <button
            onClick={handleLearnMore}
            className="w-full sm:w-auto px-8 py-4 rounded-full border border-slate-600 hover:border-luxury-gold text-slate-300 hover:text-white transition-all duration-300 font-semibold text-sm tracking-widest uppercase cursor-pointer"
          >
            Conhecer Soluções
          </button>
        </div>

        {/* Three core pillars brief */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-luxury-border/50 pt-10 text-left max-w-5xl mx-auto">
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-luxury-dark/40 border border-luxury-border/30 text-luxury-gold mt-1">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-serif text-lg text-white font-medium tracking-wide">Blindagem & Sucessão</h3>
              <p className="text-sm text-slate-400 font-light mt-2 leading-relaxed">
                Proteção jurídica de ativos contra instabilidades econômicas, estruturada sob medida para perpetuar legados familiares.
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-luxury-dark/40 border border-luxury-border/30 text-luxury-gold mt-1">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-serif text-lg text-white font-medium tracking-wide">Alocação Multimercado</h3>
              <p className="text-sm text-slate-400 font-light mt-2 leading-relaxed">
                Portfólios globais eficientes com fundos exclusivos, offshores e exposição a mercados internacionais regulados.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-luxury-dark/40 border border-luxury-border/30 text-luxury-gold mt-1">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-serif text-lg text-white font-medium tracking-wide">Visão de Family Office</h3>
              <p className="text-sm text-slate-400 font-light mt-2 leading-relaxed">
                Atendimento singular focado no ecossistema completo do cliente, englobando crédito estruturado, M&A e real estate.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
