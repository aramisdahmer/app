"use client";

import { useState } from "react";
import { BookOpen, Calendar, Clock, X, ArrowRight } from "lucide-react";

interface Article {
  id: number;
  category: string;
  title: string;
  excerpt: string;
  content: string[];
  date: string;
  readTime: string;
  author: string;
}

const articles: Article[] = [
  {
    id: 1,
    category: "Macroeconomia & Geopolítica",
    title: "A Diversificação Cambial em Cenários Globais de Alta Volatilidade",
    excerpt: "Com a transição geopolítica rumo a uma economia multipolar, a estruturação de ativos em jurisdições fortes torna-se imperativa. Entenda como blindar o poder de compra da sua família.",
    content: [
      "A volatilidade nas moedas globais tem se intensificado nos últimos anos, impulsionada por disputas geopolíticas, divergências nas taxas de juros de bancos centrais e transformações estruturais na cadeia global de suprimentos. Para famílias com patrimônio concentrado em economias emergentes, a exposição ao risco cambial de uma única jurisdição pode corroer décadas de poupança.",
      "A diversificação cambial passiva, simplesmente comprando moedas fortes físicas, é ineficiente. A engenharia moderna de portfólios sugere que a alocação internacional deva ocorrer por meio de ativos geradores de caixa em jurisdições seguras, estruturados por veículos eficientes como Offshores ou Private Trusts.",
      "Além da proteção, a alocação global oferece acesso a setores e mercados que não possuem representação significativa nas bolsas locais (ex: tecnologia disruptiva, semicondutores, biotecnologia). O equilíbrio cambial não é uma busca por ganhos especulativos, mas a fundação de um plano de proteção multigeracional contra instabilidades locais.",
    ],
    date: "10 de Junho, 2026",
    readTime: "5 min de leitura",
    author: "Aramis Dammer",
  },
  {
    id: 2,
    category: "Planejamento Tributário",
    title: "Tributação de Fundos Exclusivos: Adequações sob a Lei 14.754/23",
    excerpt: "As novas diretrizes para fundos fechados de investimento e offshores alteraram o fluxo de recolhimento tributário. Conheça as estratégias de compensação mais eficientes.",
    content: [
      "A sanção da Lei nº 14.754 de 2023 redefiniu radicalmente as regras do jogo para investidores de alta renda no Brasil. O fim do diferimento tributário indefinido em estruturas offshore e a introdução da tributação periódica ('come-cotas') para a maioria dos fundos exclusivos fechados alteraram o cálculo de retorno líquido de longo prazo.",
      "No entanto, essas mudanças não eliminam a utilidade das estruturas de planejamento patrimonial. Pelo contrário: tornam o desenho estratégico ainda mais relevante. Estruturas de Fundos de Investimento em Participações (FIP) que cumprem os requisitos de entidades de investimento continuam a manter vantagens importantes.",
      "Além disso, a consolidação de investimentos por meio de apólices de seguro de vida resgatáveis internacionais e a readequação das holdings de participações societárias oferecem novos caminhos legais para diferimento. É vital recalibrar o portfólio não apenas observando a rentabilidade bruta, mas a eficiência fiscal líquida combinada com a facilidade sucessória.",
    ],
    date: "05 de Junho, 2026",
    readTime: "8 min de leitura",
    author: "Consultoria Jurídica Interna",
  },
  {
    id: 3,
    category: "Sucessão Patrimonial",
    title: "Governança Familiar: A Transição do Patrimônio para a Próxima Geração",
    excerpt: "Mais do que transferir recursos financeiros, a perpetuação de um legado exige governança. Estruturar acordos de acionistas e comitês de investimentos são passos decisivos.",
    content: [
      "Estudos de Family Office apontam que cerca de 70% das fortunas familiares se dissipam na transição para a segunda geração, e 90% na transição para a terceira. A causa primária desse declínio quase nunca é a performance dos investimentos, mas a ausência de governança e preparação de herdeiros.",
      "A governança familiar envolve a criação de fóruns formais de discussão — como os Conselhos de Família —, a elaboração de uma Constituição Familiar e a definição clara das regras de acesso dos membros aos negócios e dividendos da holding patrimonial.",
      "Em paralelo, a estruturação de Private Trusts e Fundações Internacionais permite que os patriarcas condicionem a liberação de capital a marcos de vida importantes (como educação superior ou empreendedorismo), garantindo que o patrimônio sirva como catalisador de potencial humano, e não de inércia financeira.",
    ],
    date: "28 de Maio, 2026",
    readTime: "6 min de leitura",
    author: "Aramis Dammer",
  },
];

export default function Insights() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  return (
    <section id="insights" className="py-28 bg-luxury-dark relative overflow-hidden border-t border-luxury-border/30">
      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-luxury-gold/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-bold font-sans">
            Insights & Mercado
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light mt-4 leading-tight">
            Inteligência e Análise Macro de{" "}
            <span className="italic font-normal gold-gradient-text">Private Office</span>
          </h2>
          <p className="mt-6 text-slate-400 font-light text-base leading-relaxed">
            Nossa curadoria periódica de análises macroeconômicas, relatórios de alocação de ativos e artigos sobre governança familiar corporativa.
          </p>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((item) => (
            <article
              key={item.id}
              className="glass-panel rounded-2xl p-6 lg:p-8 flex flex-col justify-between hover:border-luxury-gold/30 hover:translate-y-[-2px] transition-all duration-300 group"
            >
              <div>
                <span className="text-[9px] tracking-widest text-luxury-accent uppercase font-bold block mb-4">
                  {item.category}
                </span>
                
                <h3 className="font-serif text-xl text-white group-hover:text-luxury-gold transition-colors duration-300 font-medium leading-snug line-clamp-2">
                  {item.title}
                </h3>
                
                <p className="mt-4 text-slate-400 text-xs font-light leading-relaxed line-clamp-4">
                  {item.excerpt}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-luxury-border/40 flex items-center justify-between">
                <div className="flex items-center space-x-3 text-[10px] text-slate-500">
                  <span className="flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {item.date}
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {item.readTime}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedArticle(item)}
                  className="flex items-center text-xs font-bold text-luxury-gold hover:text-white transition-colors cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Call to action for complete report */}
        <div className="mt-16 text-center">
          <button
            onClick={() => {
              const element = document.getElementById("planejador");
              if (element) element.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center space-x-2 text-sm font-semibold text-luxury-gold hover:text-luxury-gold-hover transition-colors group cursor-pointer"
          >
            <span>Assinar Feed de Relatórios de Alocação</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Slide-over Detail Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-luxury-dark/90 backdrop-blur-sm transition-opacity duration-300">
          <div className="relative w-full max-w-2xl bg-luxury-navy border border-luxury-border rounded-3xl p-6 md:p-8 max-h-[85vh] overflow-y-auto shadow-2xl">
            {/* Close Button */}
            <button
              onClick={() => setSelectedArticle(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white hover:bg-slate-800/40 rounded-full transition-colors cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Modal Content */}
            <div className="mt-4">
              <span className="text-[10px] tracking-widest text-luxury-gold font-bold uppercase">
                {selectedArticle.category}
              </span>
              
              <h3 className="font-serif text-2xl md:text-3xl text-white font-light mt-2 mb-4 leading-tight">
                {selectedArticle.title}
              </h3>

              <div className="flex items-center space-x-4 text-xs text-slate-500 mb-6 pb-6 border-b border-luxury-border/40">
                <span>Autor: <strong>{selectedArticle.author}</strong></span>
                <span>•</span>
                <span>{selectedArticle.date}</span>
                <span>•</span>
                <span>{selectedArticle.readTime}</span>
              </div>

              <div className="space-y-4 text-slate-300 text-sm font-light leading-relaxed">
                {selectedArticle.content.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {/* Action in Modal */}
              <div className="mt-8 pt-6 border-t border-luxury-border/40 text-center">
                <button
                  onClick={() => {
                    setSelectedArticle(null);
                    const element = document.getElementById("planejador");
                    if (element) element.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-6 py-3 rounded-full gold-gradient-bg text-luxury-navy font-bold text-xs tracking-wider uppercase hover:opacity-90 transition-all cursor-pointer"
                >
                  Conversar sobre esta estratégia
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
