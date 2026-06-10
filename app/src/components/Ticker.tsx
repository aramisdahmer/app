"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface TickerItem {
  symbol: string;
  name: string;
  value: number;
  change: number;
  isCurrency?: boolean;
  isPoints?: boolean;
}

const initialTickers: TickerItem[] = [
  { symbol: "^BVSP", name: "IBOVESPA", value: 128450, change: 0.45, isPoints: true },
  { symbol: "^GSPC", name: "S&P 500", value: 5432.25, change: -0.12, isPoints: true },
  { symbol: "USDBRL", name: "Dólar", value: 5.3420, change: -0.35, isCurrency: true },
  { symbol: "EURBRL", name: "Euro", value: 5.7815, change: 0.18, isCurrency: true },
  { symbol: "GOLD", name: "Ouro (oz)", value: 2345.10, change: 0.82, isCurrency: true },
  { symbol: "^IXIC", name: "NASDAQ", value: 17890.50, change: 0.65, isPoints: true },
  { symbol: "URTH", name: "MSCI World", value: 134.50, change: -0.05, isCurrency: true },
  { symbol: "PETR4", name: "Petrobras", value: 38.20, change: 1.20, isCurrency: true },
  { symbol: "VALE3", name: "Vale", value: 62.50, change: -0.80, isCurrency: true },
  { symbol: "AAPL", name: "Apple", value: 198.30, change: 0.40, isCurrency: true },
];

export default function Ticker() {
  const [tickers, setTickers] = useState<TickerItem[]>(initialTickers);

  useEffect(() => {
    // Simulate real-time market fluctuations
    const interval = setInterval(() => {
      setTickers((prev) =>
        prev.map((item) => {
          // Fluctuates value slightly (-0.15% to +0.15%)
          const percentFluctuation = (Math.random() - 0.5) * 0.003;
          const newValue = item.value * (1 + percentFluctuation);
          
          // New change (-0.05% to +0.05% shift)
          const changeShift = (Math.random() - 0.5) * 0.1;
          const newChange = Number((item.change + changeShift).toFixed(2));
          
          // Keep changes within reasonable ranges (-3% to 3%)
          const boundedChange = Math.max(-3, Math.min(3, newChange));

          return {
            ...item,
            value: Number(newValue.toFixed(item.isCurrency && item.symbol.length > 5 ? 4 : 2)),
            change: boundedChange,
          };
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const formatValue = (item: TickerItem) => {
    if (item.isCurrency) {
      const currencySymbol = item.symbol === "GOLD" || item.symbol === "URTH" || item.symbol === "AAPL" ? "US$" : "R$";
      return `${currencySymbol} ${item.value.toLocaleString("pt-BR", {
        minimumFractionDigits: item.symbol.length > 5 ? 4 : 2,
        maximumFractionDigits: item.symbol.length > 5 ? 4 : 2,
      })}`;
    }
    if (item.isPoints) {
      return `${Math.round(item.value).toLocaleString("pt-BR")} pts`;
    }
    return item.value.toString();
  };

  return (
    <div className="w-full bg-luxury-dark/90 border-y border-luxury-border py-2.5 overflow-hidden sticky top-0 z-40 backdrop-blur-sm mt-[76px]">
      <div className="flex whitespace-nowrap animate-marquee">
        {/* First set of items */}
        <div className="flex space-x-12 px-6">
          {tickers.map((item, index) => (
            <div key={`${item.symbol}-1-${index}`} className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400 font-semibold tracking-wider">{item.name}</span>
              <span className="text-white font-mono">{formatValue(item)}</span>
              <span
                className={`flex items-center font-mono font-semibold ${
                  item.change >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {item.change >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                )}
                {item.change >= 0 ? "+" : ""}
                {item.change.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
        {/* Duplicated set for seamless loop */}
        <div className="flex space-x-12 px-6" aria-hidden="true">
          {tickers.map((item, index) => (
            <div key={`${item.symbol}-2-${index}`} className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400 font-semibold tracking-wider">{item.name}</span>
              <span className="text-white font-mono">{formatValue(item)}</span>
              <span
                className={`flex items-center font-mono font-semibold ${
                  item.change >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {item.change >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                )}
                {item.change >= 0 ? "+" : ""}
                {item.change.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
