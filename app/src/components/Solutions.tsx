"use client";

import { Gem, Coins, Building2, Lock, ArrowUpRight } from "lucide-react";

interface SolutionItem {
  category: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  details: string[];
}

const solutions: SolutionItem[] = [
  {
    category: "Investimentos & Estruturação",
    icon: <Gem className="h-7 w-7 text-luxury-gold" />,
    title: "Engenharia Financeira Avançada",
    description: "Alocação internacional e veículos exclusivos focados em eficiência tributária e expansão de patrimônio.",
    details: [
      "Fundos Exclusivos (FIM, FIP, FII)",
      "Estruturas Offshore & Trusts",
      "ETFs Globais & Ações Internacionais",
      "Previdência Privada de Alta Renda",
    ],
  },
  {
    category: "Crédito & Alavancagem",
    icon: <Coins className="h-7 w-7 text-luxury-gold" />,
    title: "Liquidez e Otimização de Capital",
    description: "Crédito estruturado inteligente para aproveitar oportunidades táticas de mercado sem desmobilizar seu portfólio.",
    details: [
      "Home Equity de Grande Porte",
      "Consórcios & Cartas de Crédito Contempladas",
      "Operações de Leaseback Corporativo",
      "Financiamento de Ativos Especiais",
    ],
  },
  {
    category: "Corporate & Real Estate",
    icon: <Building2 className="h-7 w-7 text-luxury-gold" />,
    title: "Negócios Corporativos e Imobiliários",
    description: "Assessoria estratégica em fusões e aquisições e acesso privilegiado a ativos reais exclusivos de alta gama.",
    details: [
      "Assessoria em Fusões e Aquisições (M&A)",
      "Transações Imobiliárias de Alto Padrão",
      "Club Deals de Investimento Imobiliário",
      "Corporate Finance e Valuation",
    ],
  },
  {
    category: "Proteção Blindada",
    icon: <Lock className="h-7 w-7 text-luxury-gold" />,
    title: "Perpetuidade e Proteção Familiar",
    description: "Estruturas jurídicas e securitárias para resguardar o patrimônio contra riscos conjunturais e garantir a sucessão.",
    details: [
      "Seguros de Vida Resgatáveis Internacionais",
      "Seguro Keyman e D&O Corporativos",
      "Planejamento Sucessório Familiar",
      "Protocolo de Governança Patrimonial",
    ],
  },
];

export default function Solutions() {
  const handleScrollToContact = () => {
    const element = document.getElementById("planejador");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="solucoes" className="py-28 bg-luxury-dark relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-luxury-navy-light/10 blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 reveal-on-scroll">
          <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-bold font-sans">
            Portfólio de Soluções
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light mt-4 leading-tight">
            Serviços Customizados de{" "}
            <span className="italic font-normal gold-gradient-text">Alta Engenharia</span>
          </h2>
          <p className="mt-6 text-slate-400 font-light text-base leading-relaxed">
            Uma gama de serviços integrados projetada sob a ótica de multiespecialistas. Cuidamos de todos os aspectos da jornada financeira de sua família.
          </p>
        </div>

        {/* Solutions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {solutions.map((item, index) => (
            <div
              key={index}
              className="glass-panel hover:border-luxury-gold/50 rounded-2xl p-8 lg:p-10 transition-all duration-500 group relative hover:translate-y-[-4px] hover:shadow-xl hover:shadow-luxury-gold/5 flex flex-col justify-between"
            >
              {/* Gold gradient top border effect on hover */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-luxury-gold to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-t-2xl" />
              
              <div>
                <div className="flex items-center justify-between">
                  <div className="p-4 rounded-xl bg-luxury-navy/80 border border-luxury-border/60 text-luxury-gold transition-colors duration-500 group-hover:border-luxury-gold/30">
                    {item.icon}
                  </div>
                  <span className="text-[10px] tracking-widest font-mono text-luxury-accent uppercase font-bold">
                    Pilar 0{index + 1}
                  </span>
                </div>

                <div className="mt-8">
                  <span className="text-xs font-semibold text-luxury-gold tracking-widest uppercase block mb-2 font-sans">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-2xl text-white font-medium tracking-wide">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-slate-400 text-sm font-light leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Details List */}
                <ul className="mt-8 space-y-3 border-t border-luxury-border/40 pt-6">
                  {item.details.map((detail, idx) => (
                    <li key={idx} className="flex items-center text-xs text-slate-300 font-light">
                      <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold/60 mr-3 shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Link inside Card */}
              <div className="mt-10 flex justify-end">
                <button
                  onClick={handleScrollToContact}
                  className="flex items-center space-x-2 text-xs font-semibold tracking-wider text-luxury-accent group-hover:text-luxury-gold uppercase transition-colors duration-300 cursor-pointer"
                >
                  <span>Solicitar Informações</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Section bottom note */}
        <div className="mt-20 text-center glass-panel p-8 rounded-2xl max-w-4xl mx-auto border border-luxury-gold/10">
          <p className="text-slate-300 text-sm font-light italic leading-relaxed">
            "A estruturação de grandes patrimônios não permite atalhos. Cada veículo exclusivo e blindagem sucessória é desenhado em consonância com as leis nacionais e internacionais de conformidade."
          </p>
          <span className="block mt-4 text-[10px] tracking-widest text-luxury-accent uppercase font-semibold">
            — Aramis Dammer, Fundador & Conselheiro Patrimonial
          </span>
        </div>

      </div>
    </section>
  );
}
