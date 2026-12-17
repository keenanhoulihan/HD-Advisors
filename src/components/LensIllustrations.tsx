import { cn } from "@/lib/cn";

/*
 * Thin-line lens illustrations (CLAUDE.md "Four lenses"). Flat, unfilled, one
 * stroke weight matching the resolution line, purple with at most one aqua
 * accent. Simple emblems, never figures or hands: they have to read at 60px.
 */

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.25,
  vectorEffect: "non-scaling-stroke",
} as const;

function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 160 100"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("text-purple", className)}
      aria-hidden="true"
      focusable="false"
    >
      {children}
      <path d="M4 93H156" {...stroke} />
    </svg>
  );
}

/** The four lens emblems share a square drawing area, so they center inside a round lens. */
function Emblem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("text-purple", className)}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Programs: one mission at the center, the people it reaches around it. */
export function ProgramsIllustration({ className }: { className?: string }) {
  return (
    <Emblem className={className}>
      {/* Six spokes at 60 degrees, from the center ring to each person. */}
      <path d="M60 42V21M75.6 51L93.8 40.5M75.6 69L93.8 79.5M60 78V99M44.4 69L26.2 79.5M44.4 51L26.2 40.5" {...stroke} />
      <circle cx="60" cy="60" r="18" {...stroke} />
      <circle cx="60" cy="60" r="7" {...stroke} className="text-aqua" />
      {[
        [60, 13],
        [100.7, 36.5],
        [100.7, 83.5],
        [60, 107],
        [19.3, 83.5],
        [19.3, 36.5],
      ].map(([cx, cy]) => (
        <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="8" {...stroke} />
      ))}
    </Emblem>
  );
}

/** Revenue: three stacks of coins, each taller than the last. */
export function RevenueIllustration({ className }: { className?: string }) {
  return (
    <Emblem className={className}>
      {[
        { x: 25, coins: 3 },
        { x: 60, coins: 5 },
        { x: 95, coins: 7 },
      ].map(({ x, coins }) => {
        const top = 96 - coins * 10;
        return (
          <g key={x}>
            <ellipse cx={x} cy={top} rx="14" ry="5" {...stroke} className={coins === 7 ? "text-aqua" : undefined} />
            <path d={`M${x - 14} ${top}V96M${x + 14} ${top}V96`} {...stroke} />
            {Array.from({ length: coins }, (_, i) => (
              <path key={i} d={`M${x - 14} ${top + (i + 1) * 10}A14 5 0 0 0 ${x + 14} ${top + (i + 1) * 10}`} {...stroke} />
            ))}
          </g>
        );
      })}
    </Emblem>
  );
}

/** Administration: a clear structure, one level leading to the next. */
export function AdministrationIllustration({ className }: { className?: string }) {
  return (
    <Emblem className={className}>
      <rect x="44" y="18" width="32" height="22" rx="4" {...stroke} className="text-aqua" />
      <path d="M60 40V76M22 76V64C22 60 24 58 28 58H92C96 58 98 60 98 64V76" {...stroke} />
      {[8, 46, 84].map((x) => (
        <rect key={x} x={x} y="76" width="28" height="22" rx="4" {...stroke} />
      ))}
    </Emblem>
  );
}

/** External Affairs: a globe, for how the organization shows up in the world. */
export function ExternalAffairsIllustration({ className }: { className?: string }) {
  return (
    <Emblem className={className}>
      <circle cx="60" cy="60" r="46" {...stroke} />
      <ellipse cx="60" cy="60" rx="20" ry="46" {...stroke} />
      <path d="M60 14V106M14 60H106M21 36C42 44 78 44 99 36M21 84C42 76 78 76 99 84" {...stroke} />
      <circle cx="78.5" cy="41.5" r="5" {...stroke} className="text-aqua" fill="var(--offwhite)" />
    </Emblem>
  );
}

/** The integrated plan: four lines, one road. */
export function PlanIllustration({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      {[14, 34, 54, 74].map((y) => (
        <g key={y}>
          <circle cx="14" cy={y} r="4" {...stroke} />
          <path d={`M18 ${y}C52 ${y} 56 44 92 44`} {...stroke} />
        </g>
      ))}
      <path d="M92 44H128" {...stroke} />
      <circle cx="140" cy="44" r="12" {...stroke} />
      <path d="M134.5 44.5L138.5 48.5L146 40" {...stroke} />
    </Frame>
  );
}

export const lensIllustrations = [
  ProgramsIllustration,
  RevenueIllustration,
  AdministrationIllustration,
  ExternalAffairsIllustration,
];
