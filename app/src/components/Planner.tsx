"use client";

import { useState } from "react";
import { ChevronRight, ChevronLeft, ArrowRight, ShieldCheck, Mail, User, Phone, Briefcase } from "lucide-react";

interface Question {
  id: string;
  title: string;
  options: { value: string; label: string }[];
}

const questions: Question[] = [
  {
    id: "age",
    title: "Qual a sua faixa etária atual?",
    options: [
      { value: "under35", label: "Menos de 35 anos" },
      { value: "35to50", label: "Entre 35 e 50 anos" },
      { value: "over50", label: "Mais de 50 anos" },
    ],
  },
  {
    id: "goal",
    title: "Qual o seu principal objetivo patrimonial?",
    options: [
      { value: "succession", label: "Expansão do Legado e Sucessão Familiar" },
      { value: "income", label: "Geração de Renda Passiva e Aposentadoria" },
      { value: "protection", label: "Preservação de Capital e Proteção contra Riscos" },
    ],
  },
  {
    id: "risk",
    title: "Como define seu apetite a riscos?",
    options: [
      { value: "conservative", label: "Conservador (Foco absoluto em proteção jurídica e liquidez)" },
      { value: "moderate", label: "Moderado (Equilíbrio entre proteção, dividendos e crescimento)" },
      { value: "aggressive", label: "Arrojado (Alocação em ativos reais globais e alternativos)" },
    ],
  },
];

interface Recommendation {
  title: string;
  strategyName: string;
  description: string;
  assets: { name: string; percentage: number }[];
  keyBenefits: string[];
}

export default function Planner() {
  const [step, setStep] = useState(1); // 1 to 3: Questions, 4: Lead Form, 5: Result
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [leadData, setLeadData] = useState({ name: "", email: "", phone: "", aum: "" });
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);

  const handleSelectOption = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setTimeout(() => {
      if (step < 3) {
        setStep((s) => s + 1);
      } else {
        setStep(4);
      }
    }, 400);
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate recommendation based on answers
    let strategy: Recommendation;
    const { age, goal, risk } = answers;

    if (risk === "aggressive") {
      strategy = {
        title: "Alocação Global Tática",
        strategyName: "Estratégia Barbell Global",
        description: "Estruturação focada em alta liquidez de segurança no curto prazo combinada com forte exposição a ativos internacionais de alto crescimento e fundos alternativos no longo prazo.",
        assets: [
          { name: "Fundos Exclusivos Globais", percentage: 40 },
          { name: "Offshore Equities (EUA & Europa)", percentage: 35 },
          { name: "Ativos Alternativos / Venture Capital", percentage: 15 },
          { name: "Renda Fixa Ativa de Curta Duração", percentage: 10 },
        ],
        keyBenefits: [
          "Aproveitamento de ciclos exponenciais globais",
          "Diversificação cambial robusta (Dólar/Euro)",
          "Veículo exclusivo para mitigação tributária de ganhos",
        ],
      };
    } else if (risk === "conservative" || goal === "protection" || age === "over50") {
      strategy = {
        title: "Preservação e Perpetuidade",
        strategyName: "Estratégia de Proteção Sucessória Blindada",
        description: "Foco absoluto em segurança jurídica, liquidez sucessória e proteção contra oscilações macroeconômicas. Indicado para a consolidação e blindagem jurídica do patrimônio.",
        assets: [
          { name: "Offshore Private Trusts / Holdings", percentage: 45 },
          { name: "Seguros de Vida Resgatáveis Internacionais", percentage: 25 },
          { name: "Renda Fixa High Quality Indexada", percentage: 20 },
          { name: "Fundos Exclusivos Imobiliários", percentage: 10 },
        ],
        keyBenefits: [
          "Transmissão de herança imediata sem inventário",
          "Blindagem jurídica contra contingências civis e tributárias",
          "Manutenção do poder de compra multigeracional",
        ],
      };
    } else if (risk === "moderate" || goal === "income") {
      strategy = {
        title: "Dividendos e Renda Estruturada",
        strategyName: "Estratégia de Distribuição Multifator",
        description: "Alocação balanceada focada no fluxo constante de caixa (proventos, juros e aluguéis corporativos) com valorização moderada de capital de longo prazo.",
        assets: [
          { name: "Fundos Exclusivos Imobiliários & Crédito Privado", percentage: 35 },
          { name: "Ações de Dividendos Globais & Nacionais", percentage: 30 },
          { name: "Previdência Privada Corporativa", percentage: 20 },
          { name: "Títulos Públicos Inflação Longos", percentage: 15 },
        ],
        keyBenefits: [
          "Geração recorrente de renda com isenções fiscais",
          "Crescimento real resiliente acima da inflação local",
          "Estrutura otimizada para reinvestimento automático",
        ],
      };
    } else {
      strategy = {
        title: "Crescimento Balanceado Otimizado",
        strategyName: "Estratégia Multimercado Fatorial",
        description: "Alocação equilibrada ideal para investidores que desejam diversificação flexível. Combina fundos multimercados macro e inteligência quantitativa.",
        assets: [
          { name: "Fundos Multimercado Exclusivos", percentage: 30 },
          { name: "Renda Fixa Ativa", percentage: 30 },
          { name: "Ações Internacionais", percentage: 25 },
          { name: "Ativos Reais (Real Estate/Commodities)", percentage: 15 },
        ],
        keyBenefits: [
          "Flexibilidade operacional para se adaptar a crises",
          "Equilíbrio risco-retorno superior à média de mercado",
          "Custódia segura em múltiplos provedores financeiros",
        ],
      };
    }

    setRecommendation(strategy);
    setStep(5);
  };

  const handleReset = () => {
    setStep(1);
    setAnswers({});
    setLeadData({ name: "", email: "", phone: "", aum: "" });
    setRecommendation(null);
  };

  return (
    <section id="planejador" className="py-28 bg-luxury-dark relative overflow-hidden border-t border-luxury-border/30">
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-luxury-gold/5 blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-bold font-sans">
            Diagnóstico
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-white font-light mt-4">
            Planejador Financeiro &{" "}
            <span className="italic font-normal gold-gradient-text">Match de Objetivos</span>
          </h2>
          <p className="mt-4 text-slate-400 font-light text-sm max-w-2xl mx-auto">
            Responda a 3 perguntas essenciais para identificar o alinhamento estratégico do seu portfólio.
          </p>
        </div>

        {/* Form Panel container */}
        <div className="glass-panel rounded-3xl p-8 lg:p-12 relative min-h-[400px] flex flex-col justify-between overflow-hidden shadow-2xl">
          {/* Decorative lines */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-luxury-gold/5 rounded-bl-full pointer-events-none" />
          
          {/* Progress bar (Steps 1-3) */}
          {step <= 3 && (
            <div className="w-full bg-slate-800 h-[2px] mb-8 rounded-full relative">
              <div
                className="bg-luxury-gold h-[2px] transition-all duration-500 rounded-full"
                style={{ width: `${(step / 3) * 100}%` }}
              />
              <span className="absolute right-0 top-3 text-[10px] tracking-wider text-slate-500 font-mono">
                Pergunta {step} de 3
              </span>
            </div>
          )}

          {/* Question Flow */}
          {step <= 3 && (
            <div className="flex-grow flex flex-col justify-center">
              <h3 className="font-serif text-xl sm:text-2xl text-white font-medium mb-8">
                {questions[step - 1].title}
              </h3>
              
              <div className="space-y-4">
                {questions[step - 1].options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelectOption(questions[step - 1].id, option.value)}
                    className={`w-full text-left px-6 py-5 rounded-xl border transition-all duration-300 font-medium text-sm flex items-center justify-between group cursor-pointer ${
                      answers[questions[step - 1].id] === option.value
                        ? "border-luxury-gold bg-luxury-gold/10 text-white"
                        : "border-luxury-border/50 bg-luxury-navy/40 hover:border-luxury-gold/50 text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>{option.label}</span>
                    <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-luxury-gold group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>

              {/* Navigation Back */}
              {step > 1 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  className="flex items-center text-xs text-slate-400 hover:text-white mt-8 transition-colors self-start cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  <span>Voltar</span>
                </button>
              )}
            </div>
          )}

          {/* Step 4: Lead Capture Form */}
          {step === 4 && (
            <div className="flex-grow flex flex-col justify-center">
              <div className="mb-6">
                <span className="text-[10px] tracking-widest text-luxury-gold font-bold uppercase block mb-1">
                  Análise Pronta
                </span>
                <h3 className="font-serif text-xl sm:text-2xl text-white font-medium">
                  Solicite o acesso à sua Recomendação Estratégica
                </h3>
                <p className="text-slate-400 text-xs mt-2 font-light">
                  Preencha seus dados para receber o diagnóstico completo elaborado pelo Wealth Planner do escritório de Aramis Dammer.
                </p>
              </div>

              <form onSubmit={handleLeadSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      required
                      type="text"
                      placeholder="Seu nome completo"
                      value={leadData.name}
                      onChange={(e) => setLeadData({ ...leadData, name: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 bg-luxury-navy/80 border border-luxury-border/80 focus:border-luxury-gold text-white placeholder-slate-500 rounded-xl text-sm focus:outline-none transition-all duration-300 font-medium"
                    />
                  </div>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      required
                      type="email"
                      placeholder="E-mail profissional"
                      value={leadData.email}
                      onChange={(e) => setLeadData({ ...leadData, email: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 bg-luxury-navy/80 border border-luxury-border/80 focus:border-luxury-gold text-white placeholder-slate-500 rounded-xl text-sm focus:outline-none transition-all duration-300 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      required
                      type="tel"
                      placeholder="WhatsApp (com DDD)"
                      value={leadData.phone}
                      onChange={(e) => setLeadData({ ...leadData, phone: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 bg-luxury-navy/80 border border-luxury-border/80 focus:border-luxury-gold text-white placeholder-slate-500 rounded-xl text-sm focus:outline-none transition-all duration-300 font-medium"
                    />
                  </div>

                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <select
                      required
                      value={leadData.aum}
                      onChange={(e) => setLeadData({ ...leadData, aum: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 bg-luxury-navy/80 border border-luxury-border/80 focus:border-luxury-gold text-white placeholder-slate-500 rounded-xl text-sm focus:outline-none transition-all duration-300 font-medium appearance-none"
                    >
                      <option value="" disabled className="bg-luxury-navy text-slate-500">Volume de Patrimônio (AUM)</option>
                      <option value="under1M" className="bg-luxury-navy text-slate-300">Até R$ 1 Milhão</option>
                      <option value="1Mto5M" className="bg-luxury-navy text-slate-300">R$ 1 Milhão a R$ 5 Milhões</option>
                      <option value="5Mto10M" className="bg-luxury-navy text-slate-300">R$ 5 Milhões a R$ 10 Milhões</option>
                      <option value="over10M" className="bg-luxury-navy text-slate-300">Mais de R$ 10 Milhões</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl gold-gradient-bg text-luxury-navy font-bold text-sm tracking-wider uppercase hover:opacity-95 transition-all duration-300 shadow-md flex items-center justify-center space-x-2 mt-4 cursor-pointer"
                >
                  <span>Gerar Diagnóstico Patrimonial</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="flex items-center justify-center space-x-2 pt-2 text-[10px] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-luxury-gold" />
                  <span>Seus dados estão protegidos sob nossa rígida política de sigilo de Private Office (LGPD).</span>
                </div>
              </form>
            </div>
          )}

          {/* Step 5: Recommendation Result */}
          {step === 5 && recommendation && (
            <div className="flex-grow flex flex-col justify-center">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-luxury-border pb-6 mb-8 gap-4">
                <div>
                  <span className="text-[10px] tracking-widest text-luxury-gold font-bold uppercase block mb-1">
                    Recomendação Gerada
                  </span>
                  <h3 className="font-serif text-2xl text-white font-medium">
                    {recommendation.strategyName}
                  </h3>
                  <span className="text-xs text-slate-400 font-light">
                    Diagnóstico Patrimonial para: <strong className="text-luxury-accent font-semibold">{leadData.name}</strong>
                  </span>
                </div>
                
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-full border border-slate-700 hover:border-luxury-gold text-slate-400 hover:text-white transition-all text-xs font-semibold self-start md:self-auto cursor-pointer"
                >
                  Refazer Diagnóstico
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Allocation breakdown */}
                <div className="md:col-span-7 space-y-4">
                  <p className="text-sm text-slate-300 font-light leading-relaxed">
                    {recommendation.description}
                  </p>

                  <div className="pt-4">
                    <h4 className="text-xs font-bold tracking-wider text-white uppercase mb-4">
                      Alocação de Ativos Sugerida
                    </h4>
                    
                    <div className="space-y-4">
                      {recommendation.assets.map((asset, index) => (
                        <div key={index}>
                          <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                            <span>{asset.name}</span>
                            <span className="font-mono text-luxury-gold">{asset.percentage}%</span>
                          </div>
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-luxury-gold h-1.5 rounded-full"
                              style={{ width: `${asset.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Key Benefits */}
                <div className="md:col-span-5 p-5 rounded-2xl bg-luxury-navy-light/40 border border-luxury-border/60">
                  <h4 className="text-xs font-bold tracking-wider text-luxury-gold uppercase mb-4 flex items-center">
                    <ShieldCheck className="h-4 w-4 mr-2" />
                    Principais Benefícios
                  </h4>
                  <ul className="space-y-4">
                    {recommendation.keyBenefits.map((benefit, index) => (
                      <li key={index} className="flex items-start text-xs text-slate-300 font-light leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold mr-3 shrink-0 mt-1.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="mt-8 pt-4 border-t border-luxury-border/30 text-center">
                    <a
                      href={`https://wa.me/5511999999999?text=Ola%20Aramis%2C%20acabei%20de%20gerar%20meu%20diagnostico%20patrimonial%20de%20${recommendation.strategyName}%20no%20site%20e%20gostaria%20de%20marcar%20uma%20conversa.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 text-xs font-bold text-luxury-gold hover:underline"
                    >
                      <span>Aprofundar Estruturação no WhatsApp</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}
