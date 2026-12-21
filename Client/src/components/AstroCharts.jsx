import React, { useState } from 'react';
import { SOUTH_INDIAN_GRID, PLANET_CHIPS } from '../data/astroConfig';
import { getChartLabelsForLanguage } from '../data/chartLabels';

/**
 * Printable South Indian 4x4 Astrological Chart
 */
export function SouthIndianChart({ title, data = {}, accentColor = '#b45309', compact = false, language = 'en' }) {
  const chartLabels = getChartLabelsForLanguage(language);
  const cellMap = {};
  SOUTH_INDIAN_GRID.forEach((cell) => {
    cellMap[`${cell.row}-${cell.col}`] = cell;
  });

  return (
    <div
      className="w-full h-full grid grid-cols-4 grid-rows-4 border-[1.5px] bg-white/85"
      style={{ borderColor: accentColor, aspectRatio: '1.18 / 1' }}
    >
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) => {
          // Center merged 2x2 cell
          if (row === 1 && col === 1) {
            return (
              <div
                key="center"
                className="col-span-2 row-span-2 flex flex-col items-center justify-center p-1 text-center border-[0.75px]"
                style={{
                  borderColor: `${accentColor}66`,
                  backgroundColor: `${accentColor}0D`,
                }}
              >
                <span
                  className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-bold uppercase tracking-wider leading-tight`}
                  style={{ color: accentColor }}
                >
                  {title}
                </span>
              </div>
            );
          }
          if ((row === 1 || row === 2) && (col === 1 || col === 2)) {
            return null;
          }

          const cell = cellMap[`${row}-${col}`];
          const planets = Array.isArray(data?.[cell.rasi]) ? data[cell.rasi] : [];
          const hasLag = planets.includes('Lag');

          return (
            <div
              key={`${row}-${col}`}
              className="relative p-1 border-[0.75px] flex flex-col items-center justify-center text-center overflow-hidden"
              style={{
                borderColor: `${accentColor}55`,
                backgroundColor: hasLag ? `${accentColor}12` : 'transparent',
              }}
            >
              {hasLag && (
                <svg
                  className="absolute top-0 left-0 w-3 h-3 pointer-events-none"
                  viewBox="0 0 12 12"
                >
                  <line x1="0" y1="12" x2="12" y2="0" stroke={accentColor} strokeWidth="1.2" />
                </svg>
              )}
              <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 leading-none">
                {planets.map((p) => (
                  <span
                    key={p}
                    className={`${compact ? 'text-[7.5px]' : 'text-[8.5px]'} font-semibold tracking-tight`}
                    style={{ color: p === 'Lag' ? accentColor : '#1c1917' }}
                  >
                    {chartLabels.planets[p] || p}
                  </span>
                ))}
              </div>
              <span className="absolute bottom-[1px] right-[2px] text-[5.5px] text-stone-400 font-medium leading-none">
                {cell.num} {chartLabels.signs[cell.rasi]}
              </span>
            </div>
          );
        }),
      )}
    </div>
  );
}

/**
 * Printable North Indian Diamond Chart (SVG)
 * Maps houses 1..12 counterclockwise starting from top diamond.
 */
const NORTH_HOUSE_POSITIONS = [
  { house: 1, x: 100, y: 46 },
  { house: 2, x: 52, y: 24 },
  { house: 3, x: 24, y: 52 },
  { house: 4, x: 46, y: 100 },
  { house: 5, x: 24, y: 148 },
  { house: 6, x: 52, y: 176 },
  { house: 7, x: 100, y: 154 },
  { house: 8, x: 148, y: 176 },
  { house: 9, x: 176, y: 148 },
  { house: 10, x: 154, y: 100 },
  { house: 11, x: 176, y: 52 },
  { house: 12, x: 148, y: 24 },
];

export function NorthIndianChart({ title, data = {}, accentColor = '#b45309', language = 'en' }) {
  const chartLabels = getChartLabelsForLanguage(language);
  // Determine Lagna index (0..11) from data; default to 0 if not placed
  let lagIdx = 0;
  for (let i = 0; i < 12; i++) {
    if ((data?.[i] || []).includes('Lag')) {
      lagIdx = i;
      break;
    }
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div
        className="w-full border-[1.5px] bg-white/85 relative"
        style={{ borderColor: accentColor, aspectRatio: '1.18 / 1' }}
      >
        <svg viewBox="0 0 200 200" className="w-full h-full" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="200" y2="200" stroke={`${accentColor}88`} strokeWidth="1.2" />
          <line x1="200" y1="0" x2="0" y2="200" stroke={`${accentColor}88`} strokeWidth="1.2" />
          <polygon
            points="100,0 200,100 100,200 0,100"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.3"
          />
          {NORTH_HOUSE_POSITIONS.map((pos, idx) => {
            const signIdx = (lagIdx + idx) % 12;
            const planets = Array.isArray(data?.[signIdx]) ? data[signIdx] : [];
            return (
              <g key={pos.house}>
                <text
                  x={pos.x}
                  y={pos.y - 8}
                  textAnchor="middle"
                  fontSize="7.5"
                  fill={accentColor}
                  opacity="0.7"
                  fontWeight="600"
                >
                  {chartLabels.signs[signIdx]}
                </text>
                {planets.slice(0, 4).map((p, pIdx) => (
                  <text
                    key={p}
                    x={pos.x}
                    y={pos.y + 4 + pIdx * 9}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill={p === 'Lag' ? accentColor : '#1c1917'}
                    fontWeight="700"
                  >
                    {chartLabels.planets[p] || p}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
        <div
          className="absolute bottom-0.5 right-1 text-[8px] font-bold uppercase tracking-wider px-1 rounded bg-white/80"
          style={{ color: accentColor }}
        >
          {title}
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Chart Editor inside ProfileEditor
 */
export function AstroChartEditor({ title, data = {}, onChange, language = 'en' }) {
  const chartLabels = getChartLabelsForLanguage(language);
  const [selectedRasi, setSelectedRasi] = useState(0);
  const selectedCell = SOUTH_INDIAN_GRID.find((c) => c.rasi === selectedRasi);
  const activePlanets = Array.isArray(data?.[selectedRasi]) ? data[selectedRasi] : [];

  const togglePlanet = (planet) => {
    const next = { ...data };
    // Ensure uniqueness of Lag (and each planet) across signs
    for (let i = 0; i < 12; i++) {
      next[i] = Array.isArray(next[i]) ? next[i].filter((p) => p !== planet) : [];
    }
    if (!activePlanets.includes(planet)) {
      next[selectedRasi] = [...next[selectedRasi], planet];
    }
    onChange(next);
  };

  const clearChart = () => {
    onChange(Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, []])));
  };

  const cellMap = {};
  SOUTH_INDIAN_GRID.forEach((cell) => {
    cellMap[`${cell.row}-${cell.col}`] = cell;
  });

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-stone-700">{title}</span>
        <button
          type="button"
          onClick={clearChart}
          className="text-[11px] font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
        >
          {chartLabels.clearChart}
        </button>
      </div>

      {/* 4x4 clickable grid */}
      <div className="grid grid-cols-4 grid-rows-4 border border-amber-300 bg-white rounded-lg overflow-hidden">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((col) => {
            if (row === 1 && col === 1) {
              return (
                <div
                  key="center"
                  className="col-span-2 row-span-2 flex flex-col items-center justify-center p-2 text-center bg-amber-50/60 border border-amber-200/70"
                >
                  <span className="text-[10px] font-semibold text-amber-900">{chartLabels.selectedRasi}</span>
                  <span className="text-xs font-bold text-amber-800 mt-0.5">
                    {chartLabels.signs[selectedRasi]} ({selectedCell?.num})
                  </span>
                  <span className="text-[10px] text-stone-500 mt-1">{chartLabels.tapToToggle}</span>
                </div>
              );
            }
            if ((row === 1 || row === 2) && (col === 1 || col === 2)) return null;
            const cell = cellMap[`${row}-${col}`];
            const isSelected = cell.rasi === selectedRasi;
            const planets = Array.isArray(data?.[cell.rasi]) ? data[cell.rasi] : [];

            return (
              <button
                key={cell.rasi}
                type="button"
                onClick={() => setSelectedRasi(cell.rasi)}
                className={`min-h-[54px] p-1 border border-amber-200/70 flex flex-col items-center justify-center text-center transition cursor-pointer ${
                  isSelected ? 'bg-amber-100 ring-2 ring-inset ring-amber-600' : 'hover:bg-amber-50/70'
                }`}
              >
                <span className="text-[8.5px] font-medium text-stone-400 leading-none mb-0.5">
                  {chartLabels.signs[cell.rasi]}
                </span>
                <div className="flex flex-wrap justify-center gap-0.5">
                  {planets.map((p) => (
                    <span
                      key={p}
                      className={`text-[9px] font-bold px-1 rounded leading-tight ${
                        p === 'Lag' ? 'bg-amber-700 text-white' : 'bg-stone-200 text-stone-800'
                      }`}
                    >
                      {chartLabels.planets[p] || p}
                    </span>
                  ))}
                </div>
              </button>
            );
          }),
        )}
      </div>

      {/* Planet chips */}
      <div>
        <div className="text-[11px] font-medium text-stone-500 mb-1.5">
          {chartLabels.planetsIn} <span className="font-semibold text-amber-800">{chartLabels.signs[selectedRasi]}</span>:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PLANET_CHIPS.map((planet) => {
            const isHere = activePlanets.includes(planet);
            return (
              <button
                key={planet}
                type="button"
                onClick={() => togglePlanet(planet)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                  isHere
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-amber-400 hover:bg-amber-50'
                }`}
              >
                {chartLabels.planets[planet] || planet}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
