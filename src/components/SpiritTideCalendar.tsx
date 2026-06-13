import { useGameStore } from "@/store/gameStore";
import {
  SPIRIT_TIDE_NAMES,
  SPIRIT_TIDE_EMOJI,
  SPIRIT_TIDE_COLORS,
  SPIRIT_TIDE_BG,
  DISEASE_NAMES,
  HERBS,
  getHerbPrice,
} from "@/data/gameData";
import { Calendar, Sparkles, Bug, Coins, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useState } from "react";
import type { SpiritTideDay } from "@/types/game";

export function SpiritTideCalendar() {
  const spiritTideCalendar = useGameStore(s => s.spiritTideCalendar);
  const currentDay = useGameStore(s => s.currentDay);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const todayIndex = spiritTideCalendar.findIndex(d => d.day === currentDay);
  const selectedTide = selectedDay !== null
    ? spiritTideCalendar.find(d => d.day === selectedDay)
    : spiritTideCalendar[todayIndex] || spiritTideCalendar[0];

  const getRareBeastLabel = (chance: number) => {
    if (chance >= 0.3) return { text: "极高", color: "text-amber-600" };
    if (chance >= 0.15) return { text: "较高", color: "text-purple-600" };
    if (chance >= 0.08) return { text: "一般", color: "text-green-600" };
    if (chance >= 0.04) return { text: "较低", color: "text-blue-600" };
    return { text: "极低", color: "text-gray-500" };
  };

  const getPriceChange = (herbId: string, tideDay: SpiritTideDay) => {
    const herb = HERBS.find(h => h.id === herbId);
    if (!herb) return { price: 0, change: 0, pct: 0 };
    const currentPrice = getHerbPrice(herb, tideDay.herbPriceModifiers);
    const change = currentPrice - herb.price;
    const pct = Math.round((change / herb.price) * 100);
    return { price: currentPrice, change, pct };
  };

  return (
    <div className="card p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-lg text-clinic-deep flex items-center gap-2">
          <span>🌙</span> 灵潮日历
        </h2>
      </div>

      <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
        {spiritTideCalendar.map((tide, idx) => {
          const isToday = tide.day === currentDay;
          const isSelected = selectedDay === tide.day || (selectedDay === null && isToday);
          return (
            <button
              key={tide.day}
              onClick={() => setSelectedDay(isToday ? null : tide.day)}
              className={`flex-shrink-0 flex flex-col items-center p-2 rounded-lg border transition-all ${
                isSelected
                  ? "ring-2 ring-clinic-amber ring-offset-1 scale-105"
                  : "hover:scale-102"
              } ${SPIRIT_TIDE_BG[tide.spiritLevel]}`}
            >
              <span className="text-[10px] text-gray-500 mb-0.5">
                {isToday ? "今日" : idx === 0 ? "第1天" : `+${idx}天`}
              </span>
              <span className="text-xl mb-0.5">{SPIRIT_TIDE_EMOJI[tide.spiritLevel]}</span>
              <span className={`text-[10px] font-semibold ${SPIRIT_TIDE_COLORS[tide.spiritLevel]}`}>
                {SPIRIT_TIDE_NAMES[tide.spiritLevel]}
              </span>
              <div className="w-full h-1 bg-gray-200 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 via-purple-400 to-amber-400 transition-all"
                  style={{ width: `${tide.spiritValue}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {selectedTide && (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <div className="p-3 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span className="font-semibold text-purple-800 text-sm">
                第{selectedTide.day}天 · {SPIRIT_TIDE_NAMES[selectedTide.spiritLevel]}
              </span>
            </div>
            <p className="text-xs text-purple-700 leading-relaxed">{selectedTide.description}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] text-purple-600">灵气指数</span>
              <div className="flex-1 h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 via-purple-500 to-amber-400"
                  style={{ width: `${selectedTide.spiritValue}%` }}
                />
              </div>
              <span className="text-xs font-bold text-purple-700 tabular-nums w-8 text-right">
                {selectedTide.spiritValue}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200">
            <div className="flex items-center gap-2 mb-2">
              <Bug className="w-4 h-4 text-rose-500" />
              <span className="font-semibold text-rose-800 text-sm">多发疾病</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedTide.commonDiseases.map(disease => (
                <span
                  key={disease}
                  className="px-2 py-0.5 text-xs rounded-full bg-white/70 text-rose-700 border border-rose-200"
                >
                  {DISEASE_NAMES[disease]}
                </span>
              ))}
            </div>
            <p className="text-[10px] text-rose-600 mt-2">
              这些疾病出现概率更高，建议提前准备对应药材
            </p>
          </div>

          <div className="p-3 rounded-lg bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">🐲</span>
                <span className="font-semibold text-amber-800 text-sm">稀有灵兽来访</span>
              </div>
              <span className={`text-xs font-bold ${getRareBeastLabel(selectedTide.rareBeastChance).color}`}>
                {getRareBeastLabel(selectedTide.rareBeastChance).text}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-300 to-amber-500"
                  style={{ width: `${Math.min(100, selectedTide.rareBeastChance * 200)}%` }}
                />
              </div>
              <span className="text-[10px] text-amber-700 tabular-nums w-12 text-right">
                {Math.round(selectedTide.rareBeastChance * 100)}%
              </span>
            </div>
            <p className="text-[10px] text-amber-600 mt-2">
              灵潮涌动时珍稀灵兽出现概率大幅提升，注意把握接诊机会
            </p>
          </div>

          <div className="p-3 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200">
            <div className="flex items-center gap-2 mb-2">
              <Coins className="w-4 h-4 text-emerald-500" />
              <span className="font-semibold text-emerald-800 text-sm">药材价格波动</span>
            </div>
            <div className="space-y-1.5">
              {HERBS.slice(0, 5).map(herb => {
                const { price, change, pct } = getPriceChange(herb.id, selectedTide);
                const isUp = change > 0;
                const isDown = change < 0;
                return (
                  <div key={herb.id} className="flex items-center gap-2 text-xs">
                    <span className="text-base w-6 text-center">{herb.emoji}</span>
                    <span className="flex-1 text-emerald-800 truncate">{herb.name}</span>
                    <span className="tabular-nums text-emerald-700 font-semibold w-10 text-right">
                      {price}金
                    </span>
                    <span className={`w-14 text-right flex items-center justify-end gap-0.5 ${
                      isUp ? "text-rose-500" : isDown ? "text-emerald-500" : "text-gray-400"
                    }`}>
                      {isUp ? <TrendingUp className="w-3 h-3" /> : isDown ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                      {isUp ? "+" : ""}{pct}%
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-emerald-600 mt-2 pt-2 border-t border-emerald-200">
              💡 低价时囤药，高价时节省使用，可降低经营成本
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
