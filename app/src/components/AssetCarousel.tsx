"use client";

import { useState } from "react";
import { X, ShieldCheck, Compass, Info } from "lucide-react";

interface CarouselAsset {
  id: string;
  title: string;
  category: string;
  description: string;
  details: string[];
}

const assetsData: CarouselAsset[] = [
  {
    id: "1540968221243-29f5d70540bf",
    title: "Jellyfish Liquid Fund",
    category: "Investimentos & Alternativos",
    description: "Fundo quantitativo exclusivo focado em derivativos e liquidez diária estruturada no mercado europeu.",
    details: ["Rendimento histórico: 14.8% a.a.", "Aporte mínimo: R$ 5.000.000", "Classe: Alta Volatilidade Otimizada"],
  },
  {
    id: "1596135187959-562c650d98bc",
    title: "Residência Itaim Bibi",
    category: "Real Estate de Alto Padrão",
    description: "Mansão suspensa de 650m² com arquitetura moderna e assinatura renomada no coração financeiro de São Paulo.",
    details: ["Valuation estimado: R$ 38.000.000", "Status: Incorporação Exclusiva", "Rendimento de locação: 0.62% a.m."],
  },
  {
    id: "1628944682084-831f35256163",
    title: "Offshore Trust Switzerland",
    category: "Estruturação Internacional",
    description: "Veículo suíço para consolidação de ativos globais, com total conformidade fiscal e rígida segurança jurídica sucessória.",
    details: ["Jurisdição: Suíça (Zurique)", "Foco: Proteção familiar multigeracional", "Tributação: Diferimento consolidado"],
  },
  {
    id: "1590013330451-3946e83e0392",
    title: "Private Jet Falcon 8X",
    category: "Ativos Especiais & Alavancagem",
    description: "Estrutura de financiamento em leaseback e propriedade compartilhada de aeronave de longo alcance.",
    details: ["Operação: Leaseback estruturado", "Eficiência fiscal: Amortização acelerada", "LTV do crédito: 75%"],
  },
  {
    id: "1590421959604-741d0eec0a2e",
    title: "Yacht Sanlorenzo SD96",
    category: "Ativos Especiais",
    description: "Assessoria na aquisição e importação temporária via holding de bens com financiamento garantido por carteira liquida.",
    details: ["Garantia: Carteira de investimentos offshore", "Valuation: EUR 8.500.000", "Juros da operação: SOFR + 1.8% a.a."],
  },
  {
    id: "1572613000712-eadc57acbecd",
    title: "Fundo Exclusivo Imobiliário",
    category: "Investimentos Imobiliários",
    description: "Fundo fechado (FII) sob medida para aquisição de galpões logísticos triple-A locados para multinacionais.",
    details: ["Renda mensal: Isenta de I.R. para pessoa física", "Prazo dos contratos: Mínimo 10 anos (Atypical)", "Yield líquido estimado: IPCA + 6.8% a.a."],
  },
  {
    id: "1570097192570-4b49a6736f9f",
    title: "Holding Patrimonial UK",
    category: "Estruturação Societária",
    description: "Holding sediada no Reino Unido projetada para holding de patentes corporativas e dividendos europeus.",
    details: ["Segurança: Tratados de bi-tributação ativos", "Vantagem: Isenção de retenção na fonte", "Custódia: Private Bank parceiro"],
  },
  {
    id: "1620789550663-2b10e0080354",
    title: "Cobertura Faria Lima",
    category: "Real Estate de Alto Padrão",
    description: "Lajes corporativas premium em edifício triple-A de alta eficiência na Avenida Faria Lima.",
    details: ["Área total: 1.200m²", "Inquilino: Empresa multinacional de tech", "Cap Rate anual: 7.8% líquido"],
  },
  {
    id: "1617775623669-20bff4ffaa5c",
    title: "Fundo de Private Equity",
    category: "Investimentos & Alternativos",
    description: "Acesso direto a rodadas de investimento em escala growth de fintechs e agrotechs líderes.",
    details: ["Horizonte: 7 a 10 anos", "Público alvo: Investidor Qualificado", "Target de retorno: 22% TIR esperada"],
  },
  {
    id: "1548600916-dc8492f8e845",
    title: "Seguro Sucessório Vitalício",
    category: "Proteção & Sucessão",
    description: "Apólice internacional de seguro de vida resgatável de grande porte para cobrir custos de inventário imediato.",
    details: ["Capital segurado: US$ 10.000.000", "Resgate: Parcial disponível após 5 anos", "Transmissão: Fora do inventário comum"],
  },
  {
    id: "1573824969595-a76d4365a2e6",
    title: "Geração de Renda Real Estate",
    category: "Investimentos",
    description: "Alocação tática em condomínios residenciais multifamiliares de luxo focados em renda passiva em Miami.",
    details: ["Moeda: Indexado ao Dólar (USD)", "Distribuição: Trimestral direta", "Benefício: Depreciação fiscal acelerada nos EUA"],
  },
  {
    id: "1633936929709-59991b5fdd72",
    title: "Alocação Multimercado Global",
    category: "Investimentos",
    description: "Portfólio global administrado sob modelo discricionário de Wealth Management, com hedge dinâmico.",
    details: ["Hedge: Ativo contra crises cambiais", "Alocação: 60% ações, 40% renda fixa global", "Rebalanceamento: Mensal automatizado"],
  },
];

export default function AssetCarousel() {
  const [selectedAsset, setSelectedAsset] = useState<CarouselAsset | null>(null);

  return (
    <section id="portfolio-assets" className="py-24 bg-luxury-dark relative overflow-hidden border-t border-luxury-border/30">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-luxury-navy-light/10 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-bold font-sans">
            Ativos sob Aconselhamento
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light mt-4">
            Showcase de Ativos e{" "}
            <span className="italic font-normal gold-gradient-text">Projetos Globais</span>
          </h2>
          <p className="mt-4 text-slate-400 font-light text-sm">
            Exemplos de veículos de investimentos, ativos reais e estruturas patrimoniais estruturadas para o nosso círculo restrito de clientes.
          </p>
        </div>

        {/* 3D Carousel Viewport */}
        <div className="relative py-12 flex justify-center items-center">
          <div className="carousel-scene">
            <div className="carousel-a3d" style={{ "--n": assetsData.length } as React.CSSProperties}>
              {assetsData.map((asset, index) => (
                <img
                  key={asset.id}
                  className="carousel-card"
                  src={`https://images.unsplash.com/photo-${asset.id}?w=280&q=80`}
                  style={{ "--i": index } as React.CSSProperties}
                  alt={asset.title}
                  onClick={() => setSelectedAsset(asset)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Navigation hint */}
        <div className="text-center flex justify-center items-center space-x-2 text-slate-500 text-xs mt-4">
          <Info className="h-4 w-4 text-luxury-gold" />
          <span>Passe o mouse sobre as fotos para pausar a rotação. Clique em uma imagem para abrir os detalhes do ativo.</span>
        </div>

      </div>

      {/* Detail Modal */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-luxury-dark/95 backdrop-blur-sm transition-opacity duration-300">
          <div className="relative w-full max-w-lg bg-luxury-navy border border-luxury-border rounded-3xl p-6 md:p-8 shadow-2xl">
            {/* Close */}
            <button
              onClick={() => setSelectedAsset(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white hover:bg-slate-800/40 rounded-full transition-colors cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Content */}
            <div className="mt-4">
              <span className="text-[10px] tracking-widest text-luxury-gold font-bold uppercase block mb-1">
                {selectedAsset.category}
              </span>
              <h3 className="font-serif text-2xl text-white font-medium mb-4">
                {selectedAsset.title}
              </h3>
              
              <div className="aspect-[16/10] w-full rounded-xl overflow-hidden mb-6 border border-luxury-border">
                <img
                  src={`https://images.unsplash.com/photo-${selectedAsset.id}?w=600&q=80`}
                  alt={selectedAsset.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-slate-300 text-sm font-light leading-relaxed mb-6">
                {selectedAsset.description}
              </p>

              <div className="p-4 rounded-xl bg-luxury-dark/60 border border-luxury-border/40">
                <h4 className="text-[10px] tracking-widest text-luxury-gold uppercase font-bold mb-3 flex items-center">
                  <Compass className="h-3.5 w-3.5 mr-2" />
                  Especificações Técnicas
                </h4>
                <ul className="space-y-2.5">
                  {selectedAsset.details.map((detail, idx) => (
                    <li key={idx} className="flex items-center text-xs text-slate-300 font-light">
                      <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold mr-3 shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => {
                    setSelectedAsset(null);
                    const element = document.getElementById("planejador");
                    if (element) element.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-6 py-3 rounded-full gold-gradient-bg text-luxury-navy font-bold text-xs tracking-wider uppercase hover:opacity-90 transition-all cursor-pointer flex items-center space-x-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Consultar Viabilidade Patrimonial</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
