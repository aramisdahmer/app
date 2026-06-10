"use client";

import { Landmark, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-luxury-dark border-t border-luxury-border/50 pt-20 pb-10 relative overflow-hidden">
      {/* Visual background details */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-luxury-gold/2 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Top footer row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-16 border-b border-luxury-border/30">
          
          {/* Logo and About */}
          <div className="md:col-span-5 space-y-6">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => scrollToSection("home")}>
              <Landmark className="h-8 w-8 text-luxury-gold" />
              <div className="flex flex-col">
                <span className="font-serif text-lg tracking-widest font-semibold text-white uppercase">
                  Aramis Dammer
                </span>
                <span className="text-[9px] tracking-[0.25em] text-luxury-accent uppercase font-sans">
                  Private Wealth Management
                </span>
              </div>
            </div>
            
            <p className="text-xs text-slate-400 font-light leading-relaxed max-w-sm">
              Escritório de assessoria patrimonial especializada em grandes fortunas, estruturação sucessória e alocação global de ativos. Transmitindo segurança e sofisticação multigeracional.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold tracking-widest text-white uppercase">
              Mapa do Portal
            </h4>
            <ul className="space-y-2.5">
              {[
                { name: "Início", id: "home" },
                { name: "Soluções de Engenharia", id: "solucoes" },
                { name: "Simulador Patrimonial", id: "simulador" },
                { name: "Match de Objetivos", id: "planejador" },
                { name: "Insights do Private Office", id: "insights" },
              ].map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => scrollToSection(link.id)}
                    className="text-xs text-slate-400 hover:text-luxury-gold transition-colors duration-300 cursor-pointer"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold tracking-widest text-white uppercase">
              Private Office
            </h4>
            
            <ul className="space-y-3 text-xs text-slate-400 font-light">
              <li className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-luxury-gold shrink-0" />
                <span>Av. Brigadeiro Faria Lima, 3477 - Itaim Bibi, São Paulo - SP</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-luxury-gold shrink-0" />
                <span>+55 (11) 99999-9999</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-luxury-gold shrink-0" />
                <span>privateoffice@aramisdammer.com.br</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Legal Disclaimers (Crucial for high-end Private Wealth / Finance portal) */}
        <div className="py-10 border-b border-luxury-border/30 text-[10px] text-slate-500 font-light space-y-4 leading-relaxed">
          <p>
            <strong>AVISO LEGAL E DECLARAÇÃO DE CONFORMIDADE:</strong> Aramis Dammer Private Wealth Management é um escritório de assessoria patrimonial e planejamento sucessório. Nossos serviços englobam consultoria financeira estratégica, alinhamento de objetivos de vida e indicação de veículos de investimentos globais. A custódia e execução física das operações financeiras descritas neste portal são operacionalizadas por instituições financeiras parceiras devidamente registradas na Comissão de Valores Mobiliários (CVM) e autorizadas pelo Banco Central do Brasil.
          </p>
          <p>
            Investimentos em ativos financeiros e de capital carregam riscos de mercado e de oscilações cambiais. O retorno histórico simulado ou verificado em relatórios não representa garantia de ganhos futuros. A estruturação de veículos de investimentos no exterior (Holdings, Offshores, Trusts e Fundações) observa estritamente os preceitos normativos da Receita Federal do Brasil, do Banco Central do Brasil e os marcos de conformidade fiscal internacional (FATCA e CRS).
          </p>
        </div>

        {/* Copyright & Bottom */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>
            © {new Date().getFullYear()} ARAMIS DAMMER. Todos os direitos reservados.
          </span>
          <div className="flex space-x-6 mt-4 sm:mt-0 font-sans">
            <a href="#" className="hover:text-luxury-gold transition-colors">Políticas de Privacidade</a>
            <a href="#" className="hover:text-luxury-gold transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-luxury-gold transition-colors">ANBIMA / CVM</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
