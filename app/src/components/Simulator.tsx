"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Info, HelpCircle } from "lucide-react";

interface ChartDataPoint {
  year: number;
  totalInvested: number;
  totalWealth: number;
  interestAcquired: number;
}

export default function Simulator() {
  const [mounted, setMounted] = useState(false);
  const [initialCapital, setInitialCapital] = useState(100000);
  const [monthlyContribution, setMonthlyContribution] = useState(5000);
  const [annualRate, setAnnualRate] = useState(10);
  const [years, setYears] = useState(25);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Math logic for compound interest calculated monthly but displayed annually
    const data: ChartDataPoint[] = [];
    const monthlyRate = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    
    // Add Year 0
    data.push({
      year: 0,
      totalInvested: initialCapital,
      totalWealth: initialCapital,
      interestAcquired: 0,
    });

    for (let y = 1; y <= years; y++) {
      const totalMonths = y * 12;
      
      // FV of initial capital
      const fvInitial = initialCapital * Math.pow(1 + monthlyRate, totalMonths);
      
      // FV of monthly contributions
      let fvMonthly = 0;
      if (monthlyContribution > 0) {
        fvMonthly = monthlyContribution * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate);
      }

      const totalWealth = fvInitial + fvMonthly;
      const totalInvested = initialCapital + monthlyContribution * totalMonths;
      const interestAcquired = Math.max(0, totalWealth - totalInvested);

      data.push({
        year: y,
        totalInvested: Math.round(totalInvested),
        totalWealth: Math.round(totalWealth),
        interestAcquired: Math.round(interestAcquired),
      });
    }

    setChartData(data);
  }, [initialCapital, monthlyContribution, annualRate, years]);

  const formatBRL = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });
  };

  const finalWealth = chartData[chartData.length - 1]?.totalWealth || 0;
  const finalInvested = chartData[chartData.length - 1]?.totalInvested || 0;
  const finalInterest = chartData[chartData.length - 1]?.interestAcquired || 0;

  return (
    <section id="simulador" className="py-28 bg-luxury-navy relative overflow-hidden border-t border-luxury-border/30">
      {/* Background visual details */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-luxury-gold/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-luxury-navy-light/40 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-bold font-sans">
            Hub de Ferramentas Interativas
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light mt-4 leading-tight">
            Simulador de Crescimento{" "}
            <span className="italic font-normal gold-gradient-text">Patrimonial</span>
          </h2>
          <p className="mt-6 text-slate-400 font-light text-base leading-relaxed">
            Visualize o efeito exponencial dos juros compostos ao longo do tempo. Compare o seu capital investido com a rentabilidade acumulada de suas alocações estratégicas.
          </p>
        </div>

        {/* Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Controls Panel */}
          <div className="lg:col-span-4 glass-panel rounded-2xl p-6 lg:p-8 flex flex-col justify-between">
            <h3 className="font-serif text-xl text-white font-medium mb-6 pb-4 border-b border-luxury-border/40">
              Configurações
            </h3>

            <div className="space-y-6 flex-grow">
              {/* Initial Capital */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="initialCapital" className="text-xs text-slate-300 font-medium tracking-wide">
                    Aporte Inicial (R$)
                  </label>
                  <span className="text-sm font-mono text-luxury-gold font-semibold">
                    {formatBRL(initialCapital)}
                  </span>
                </div>
                <input
                  id="initialCapital"
                  type="range"
                  min="10000"
                  max="10000000"
                  step="10000"
                  value={initialCapital}
                  onChange={(e) => setInitialCapital(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                  <span>10k</span>
                  <span>5M</span>
                  <span>10M</span>
                </div>
              </div>

              {/* Monthly Contribution */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="monthlyContribution" className="text-xs text-slate-300 font-medium tracking-wide">
                    Aporte Mensal (R$)
                  </label>
                  <span className="text-sm font-mono text-luxury-gold font-semibold">
                    {formatBRL(monthlyContribution)}
                  </span>
                </div>
                <input
                  id="monthlyContribution"
                  type="range"
                  min="0"
                  max="500000"
                  step="1000"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                  <span>R$ 0</span>
                  <span>250k</span>
                  <span>500k</span>
                </div>
              </div>

              {/* Interest Rate */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="annualRate" className="text-xs text-slate-300 font-medium tracking-wide">
                    Taxa Anual Esperada (%)
                  </label>
                  <span className="text-sm font-mono text-luxury-gold font-semibold">
                    {annualRate}% a.a.
                  </span>
                </div>
                <input
                  id="annualRate"
                  type="range"
                  min="2"
                  max="25"
                  step="0.5"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                  <span>2%</span>
                  <span>13.5%</span>
                  <span>25%</span>
                </div>
              </div>

              {/* Duration */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="years" className="text-xs text-slate-300 font-medium tracking-wide">
                    Tempo de Alocação (Anos)
                  </label>
                  <span className="text-sm font-mono text-luxury-gold font-semibold">
                    {years} {years === 1 ? "ano" : "anos"}
                  </span>
                </div>
                <input
                  id="years"
                  type="range"
                  min="1"
                  max="40"
                  step="1"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                  <span>1 ano</span>
                  <span>20 anos</span>
                  <span>40 anos</span>
                </div>
              </div>
            </div>

            {/* Disclaimer info */}
            <div className="mt-8 flex items-start space-x-3 p-3 rounded-lg bg-luxury-dark/60 border border-luxury-border/30 text-slate-400">
              <Info className="h-5 w-5 text-luxury-gold shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed font-light">
                As simulações baseiam-se em rendimentos brutos nominais, não contemplando tributação ou inflação do período. Rentabilidade passada não garante retorno futuro.
              </p>
            </div>
          </div>

          {/* Graph & Summary Panel */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
            
            {/* Top Cards Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-panel rounded-xl p-5 border-l-2 border-l-slate-400">
                <span className="text-[10px] tracking-wider text-slate-400 uppercase font-semibold block">
                  Total Investido
                </span>
                <span className="text-xl font-mono text-white font-bold block mt-1.5">
                  {formatBRL(finalInvested)}
                </span>
              </div>

              <div className="glass-panel rounded-xl p-5 border-l-2 border-l-luxury-accent">
                <span className="text-[10px] tracking-wider text-slate-400 uppercase font-semibold block">
                  Rendimento Gerado
                </span>
                <span className="text-xl font-mono text-luxury-accent font-bold block mt-1.5">
                  {formatBRL(finalInterest)}
                </span>
              </div>

              <div className="glass-panel rounded-xl p-5 border-l-2 border-l-luxury-gold bg-luxury-dark/40">
                <span className="text-[10px] tracking-wider text-slate-400 uppercase font-semibold block">
                  Montante Final
                </span>
                <span className="text-xl font-mono text-luxury-gold font-bold block mt-1.5">
                  {formatBRL(finalWealth)}
                </span>
              </div>
            </div>

            {/* Dynamic Graph Container */}
            <div className="glass-panel rounded-2xl p-6 flex-grow flex flex-col justify-center min-h-[350px]">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h4 className="text-sm font-semibold tracking-wider text-white uppercase">
                    Evolução Temporal
                  </h4>
                  <span className="text-[10px] text-slate-400">Projeção anual de rendimentos compostos</span>
                </div>
                <div className="flex items-center space-x-4 text-xs font-semibold">
                  <span className="flex items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500 mr-2" />
                    <span className="text-slate-300">Investido</span>
                  </span>
                  <span className="flex items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-luxury-gold mr-2" />
                    <span className="text-luxury-gold">Patrimônio</span>
                  </span>
                </div>
              </div>

              <div className="w-full h-[280px]">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorWealth" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#d4af37" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#d4af37" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                      <XAxis
                        dataKey="year"
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val) => `Ano ${val}`}
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val) => {
                          if (val >= 1000000) return `R$ ${(val / 1000000).toFixed(1)}M`;
                          if (val >= 1000) return `R$ ${(val / 1000).toFixed(0)}k`;
                          return `R$ ${val}`;
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#070a13",
                          border: "1px solid rgba(197, 168, 128, 0.25)",
                          borderRadius: "12px",
                          fontFamily: "monospace",
                          fontSize: "11px",
                        }}
                        labelFormatter={(label) => `Ano: ${label}`}
                        formatter={(value: any, name: any) => {
                          const formatted = formatBRL(Number(value));
                          const labelName =
                            name === "totalWealth" ? "Patrimônio" : "Total Investido";
                          const labelColor = name === "totalWealth" ? "#d4af37" : "#94a3b8";
                          return [
                            <span key={name} style={{ color: labelColor }}>
                              {formatted}
                            </span>,
                            labelName,
                          ];
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="totalWealth"
                        stroke="#d4af37"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorWealth)"
                      />
                      <Area
                        type="monotone"
                        dataKey="totalInvested"
                        stroke="#64748b"
                        strokeWidth={1.5}
                        fillOpacity={1}
                        fill="url(#colorInvested)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                    Carregando Prospecção...
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
