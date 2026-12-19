import React, { useMemo, useState, useEffect } from 'react';
import { SOLAR_TERMS } from '../constants';
import { SolarTerm } from '../types';
import { getSolarTermDates, getTodayInfo } from '../services/solarLogic';

interface SolarClockProps {
  currentTerm: SolarTerm;
  selectedTerm: SolarTerm;
  onSelectTerm: (term: SolarTerm) => void;
}

const DISPLAY_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

// 当年 24 节气真实日期（天文算法，见 services/solarLogic）
const TERM_DATES = getSolarTermDates(new Date().getFullYear());
const termDate = (term: SolarTerm) => TERM_DATES.get(term.id)!;

// Helper to get terms for a specific month index (0 = Jan)，按真实交节日归月
const getTermsForMonth = (monthIndex: number) =>
  SOLAR_TERMS.filter(term => termDate(term).getMonth() === monthIndex);

const daysInMonth = (monthIndex: number) =>
  new Date(new Date().getFullYear(), monthIndex + 1, 0).getDate();

const SolarClock: React.FC<SolarClockProps> = ({ currentTerm, selectedTerm, onSelectTerm }) => {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dimensions - ENLARGED
  const cx = 250;
  const cy = 250;
  
  // Enlarge the disk radii to fill 500x500 space
  const innerRadius = 110; 
  const baseOuterRadius = 224;
  const expandedOuterRadius = 246;

  // Get current calendar date info
  const now = new Date();
  const currentCalendarMonthIndex = now.getMonth();
  const currentDay = now.getDate();

  // Identify which month should be expanded.
  const selectedTermMonthIndex = termDate(selectedTerm).getMonth();
  
  const effectiveFocusIndex = (selectedTerm.id === currentTerm.id)
    ? currentCalendarMonthIndex
    : selectedTermMonthIndex;

  const activeMonthIndex = hoveredMonth !== null ? hoveredMonth : effectiveFocusIndex;

  // Rotation: Feb (Index 1) at top (0 degrees).
  // Index 0 (Jan) needs to be at -30 deg relative to top.
  const globalRotationOffset = -30;

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }

  const describeArc = (x: number, y: number, innerR: number, outerR: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, outerR, endAngle);
    const end = polarToCartesian(x, y, outerR, startAngle);
    const innerStart = polarToCartesian(x, y, innerR, endAngle);
    const innerEnd = polarToCartesian(x, y, innerR, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
      "M", start.x, start.y,
      "A", outerR, outerR, 0, largeArcFlag, 0, end.x, end.y,
      "L", innerEnd.x, innerEnd.y,
      "A", innerR, innerR, 0, largeArcFlag, 1, innerStart.x, innerStart.y,
      "Z"
    ].join(" ");
  }

  // Generate Month Segments
  const monthSegments = useMemo(() => {
    return DISPLAY_MONTHS.map((monthNameDisplay, index) => {
      const isExpanded = index === activeMonthIndex;
      const termsInMonth = getTermsForMonth(index);
      const isCurrentCalendarMonth = index === currentCalendarMonthIndex;
      
      const startAngle = (index * 30) + globalRotationOffset;
      const endAngle = ((index + 1) * 30) + globalRotationOffset;
      const midAngle = startAngle + 15;

      const outerR = isExpanded ? expandedOuterRadius : baseOuterRadius;
      
      // --- Content Generation ---
      
      // 1. Arc Path
      const arcPath = describeArc(cx, cy, innerRadius, outerR, startAngle, endAngle);

      // 2. Solar Term Labels (Now OUTSIDE the ring)
      const termLabels = termsInMonth.map((term) => {
         // 标签角度落在真实交节日上，与刻度、今日指针同一把尺
         const termAngle = startAngle + ((termDate(term).getDate() - 0.5) / daysInMonth(index)) * 30;
         
         // Logic for text placement radius - Moved OUTSIDE
         // If expanded, push further out to clear ticks
         const labelR = isExpanded ? outerR + 20 : outerR + 14;
         
         const pos = polarToCartesian(cx, cy, labelR, termAngle);
         
         // Normalize angle for text rotation checking (0-360)
         let normalizedAngle = (termAngle + 360) % 360;
         
         // Standard rotation logic
         let textRotate = termAngle - 90;
         if (normalizedAngle > 180 && normalizedAngle < 360) {
             textRotate = termAngle + 90;
         }

         return (
           <g key={term.id} 
              className="pointer-events-none"
              transform={`translate(${pos.x}, ${pos.y})`}>
             <text 
                textAnchor="middle" 
                dominantBaseline="middle"
                transform={`rotate(${textRotate})`}
                className={`font-serif ${isCurrentCalendarMonth ? 'text-[13px] fill-red-700 font-bold' : isExpanded ? 'text-[12px] fill-stone-800 font-bold' : 'text-[12px] fill-stone-600 font-medium'}`}
             >
               {term.name}
             </text>
           </g>
         );
      });

      // 3. Daily Ticks (Outer Ring)
      let dayTicks = null;
      if (isExpanded) {
        const dim = daysInMonth(index);
        const anglePerDay = 30 / dim;

        dayTicks = Array.from({ length: dim }).map((_, dIndex) => {
          const day = dIndex + 1;
          const tickAngle = startAngle + (dIndex * anglePerDay) + (anglePerDay / 2);
          
          const matchedTerm = termsInMonth.find(t => termDate(t).getDate() === day);
          const isTermDay = !!matchedTerm;
          
          // Check if this tick is "Today"
          const isToday = isCurrentCalendarMonth && day === currentDay;

          // Ticks sit on the outer edge
          const tickLength = isTermDay ? 8 : 4;
          const tickInnerR = outerR - tickLength;
          const tickOuterR = outerR; 
          
          const p1 = polarToCartesian(cx, cy, tickInnerR, tickAngle);
          const p2 = polarToCartesian(cx, cy, tickOuterR, tickAngle);
          
          // Numbers are placed just inside the ticks for readability
          const textPos = polarToCartesian(cx, cy, tickInnerR - 8, tickAngle);

          // Unified Rotation Logic
          let normalizedTickAngle = (tickAngle + 360) % 360;
          let tickRotate = tickAngle - 90;
          if (normalizedTickAngle > 180 && normalizedTickAngle < 360) {
              tickRotate = tickAngle + 90;
          }

          return (
            <g key={day} onClick={(e) => {
                if (matchedTerm) {
                    e.stopPropagation(); 
                    onSelectTerm(matchedTerm);
                }
            }}>
              <line 
                x1={p1.x} y1={p1.y} 
                x2={p2.x} y2={p2.y} 
                stroke={isTermDay ? "#ef4444" : (isToday ? "#16a34a" : "#a8a29e")} 
                strokeWidth={isTermDay || isToday ? 2 : 1}
                className={isTermDay ? "cursor-pointer" : ""}
              />
              
              {/* Highlight "Today" with a pulsing circle at the base of the tick - GREEN */}
              {isToday && (
                 <circle cx={p1.x} cy={p1.y} r={3} fill="#16a34a" className="animate-pulse" />
              )}

              {isTermDay && (
                <g>
                    <text
                        x={textPos.x} y={textPos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="text-[9px] fill-red-600 font-bold font-sans pointer-events-none select-none"
                        transform={`rotate(${tickRotate}, ${textPos.x}, ${textPos.y})`}
                    >
                        {day}
                    </text>
                    {matchedTerm.id === selectedTerm.id && (
                        <circle cx={p2.x} cy={p2.y} r={3} fill="#ef4444" className="animate-pulse" />
                    )}
                </g>
              )}
            </g>
          );
        });
      }

      return (
        <g 
            key={monthNameDisplay}
            onMouseEnter={() => setHoveredMonth(index)}
            onMouseLeave={() => setHoveredMonth(null)}
            onClick={() => setHoveredMonth(index)}
            className="transition-all duration-300 cursor-pointer"
            style={{ transformOrigin: `${cx}px ${cy}px` }}
        >
            <path
                d={arcPath}
                fill={isExpanded ? '#ffffff' : '#fcfbf8'}
                stroke={isExpanded ? '#ffffff' : '#e5e5e5'}
                strokeWidth={isExpanded ? 3 : 1}
                className={`transition-all duration-300 ${
                    isExpanded 
                    ? 'drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]' // White fluorescent effect (Cool blue glow)
                    : 'hover:fill-stone-50'
                }`}
            />
            
            {/* Month Name Label - Now INSIDE the segment */}
            {(() => {
                const labelAngle = midAngle;
                // Place it in the middle of the colored arc
                const labelRadius = (innerRadius + outerR) / 2;
                const labelPos = polarToCartesian(cx, cy, labelRadius, labelAngle);
                
                // Rotate to match the radial line
                let labelRotate = labelAngle - 90;
                let normalizedAngle = (labelAngle + 360) % 360;
                if (normalizedAngle > 180 && normalizedAngle < 360) {
                     labelRotate = labelAngle + 90;
                }

                return (
                    <text
                        x={labelPos.x} y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${labelRotate}, ${labelPos.x}, ${labelPos.y})`}
                        className={`text-[13px] tracking-wider select-none pointer-events-none ${
                            isCurrentCalendarMonth 
                                ? 'fill-red-600 font-extrabold' 
                                : (isExpanded ? 'fill-stone-500 font-bold' : 'fill-stone-400 font-bold')
                        }`}
                    >
                        {monthNameDisplay}
                    </text>
                )
            })()}

            {termLabels}
            {dayTicks}
        </g>
      );
    });
  }, [activeMonthIndex, selectedTerm, onSelectTerm, currentCalendarMonthIndex, currentDay]);

  // 今日指针：今天在全年圆上的位置（与节气标签、刻度同一把尺）
  const todayAngle =
    currentCalendarMonthIndex * 30 + globalRotationOffset +
    ((currentDay - 0.5) / daysInMonth(currentCalendarMonthIndex)) * 30;
  const todayInner = polarToCartesian(cx, cy, innerRadius + 4, todayAngle);
  const todayOuter = polarToCartesian(cx, cy, expandedOuterRadius + 6, todayAngle);
  const todayInfo = getTodayInfo(now);
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];

  return (
    <div className="relative w-full max-w-[min(94vw,560px)] mx-auto my-1">
      <div className="relative w-full aspect-square">
      <svg viewBox="-28 -28 556 556" className="w-full h-full drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="hubGradient" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#292524" />
            <stop offset="70%" stopColor="#141210" />
            <stop offset="100%" stopColor="#0c0a09" />
          </radialGradient>
          <pattern id="hubScan" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="1" fill="#ffffff" opacity="0.05" />
          </pattern>
          <clipPath id="hubClip">
            <circle cx={cx} cy={cy} r={innerRadius - 10} />
          </clipPath>
        </defs>
        <circle cx={cx} cy={cy} r={baseOuterRadius} fill="#fafaf9" className="opacity-50" />

        {monthSegments}

        {/* 今日指针：细线 + 外缘红点，不遮挡节气名 */}
        <g className="pointer-events-none">
          <line
            x1={todayInner.x} y1={todayInner.y}
            x2={todayOuter.x} y2={todayOuter.y}
            stroke="#dc2626" strokeWidth="1.6" strokeOpacity="0.55"
            strokeDasharray="1 5" strokeLinecap="round"
          />
          <circle cx={todayOuter.x} cy={todayOuter.y} r="4" fill="#dc2626" stroke="#fff" strokeWidth="1.6" />
        </g>

        {/* Center Hub：暗盘 LCD 与米白衬线做成故意的反差 */}
        <circle cx={cx} cy={cy} r={innerRadius - 10} fill="url(#hubGradient)" stroke="#44403c" strokeWidth="1.5" className="drop-shadow-lg" />
        <g clipPath="url(#hubClip)">
          <rect x={cx - innerRadius} y={cy - innerRadius} width={innerRadius * 2} height={innerRadius * 2} fill="url(#hubScan)" />
        </g>
        <circle cx={cx} cy={cy} r={innerRadius - 18} fill="none" stroke="#d6c9a8" strokeOpacity="0.35" strokeWidth="1" />

        <g style={{ transform: `translate(${cx}px, ${cy}px)` }}>
            {/* 日期行：衬线小字，把暗盘与外圈的东方语汇接起来 */}
            <text
                x="0" y="-38"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13" letterSpacing="3"
                className="font-serif fill-stone-400 select-none"
            >
                {`${now.getMonth() + 1}月${currentDay}日 · 星期${weekday}`}
            </text>
            {/* LCD 幽灵数字（未点亮的段码） */}
            <text
                x="0" y="2"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="37" letterSpacing="1" textLength="166" lengthAdjust="spacingAndGlyphs"
                className="font-lcd fill-[#4ade80] opacity-[0.10] select-none"
            >
                88:88:88
            </text>
            {/* Real digits (foreground) */}
            <text
                x="0" y="2"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="37" letterSpacing="1" textLength="166" lengthAdjust="spacingAndGlyphs"
                className="font-lcd fill-[#4ade80] select-none drop-shadow-[0_0_6px_rgba(74,222,128,0.75)]"
            >
                {currentTime.toLocaleTimeString('zh-CN', { hour12: false })}
            </text>
            <text
                x="0" y="42"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13" letterSpacing="2"
                className="font-serif fill-[#d6c9a8] select-none"
            >
                {`${currentTerm.name} · 第${todayInfo.dayIndex}天`}
            </text>
        </g>
      </svg>
      </div>
      {/* 图例 */}
      <div className="flex items-center justify-center gap-5 text-[11px] text-stone-500 -mt-1 select-none">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-red-600 ring-1 ring-white"></span>
          今日位置
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-[2px] bg-red-500"></span>
          节气交节日
        </span>
        <span>点月份扇区查看该月节气</span>
      </div>
    </div>
  );
};

export default SolarClock;
