import { X } from 'lucide-react';
import type { ExerciseItem } from '../data/fitness';

interface ExerciseIllustrationProps {
  exerciseId: string;
  muscle?: string;
  className?: string;
}

const STEEL = '#4A5750';
const STEEL_DARK = '#2A342E';
const BODY = '#D4DBD6';
const LIME = '#D4F542';
const ARROW = '#D4F542';

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="azm-arrow"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="5.5"
        markerHeight="5.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1 L 8 5 L 0 9 z" fill={ARROW} />
      </marker>
    </defs>
  );
}

function GridBackdrop() {
  return (
    <>
      <rect width="220" height="140" rx="12" fill="#0C100E" />
      <g stroke="#18201B" strokeWidth="1">
        <line x1="0" y1="35" x2="220" y2="35" />
        <line x1="0" y1="70" x2="220" y2="70" />
        <line x1="0" y1="105" x2="220" y2="105" />
        <line x1="55" y1="0" x2="55" y2="140" />
        <line x1="110" y1="0" x2="110" y2="140" />
        <line x1="165" y1="0" x2="165" y2="140" />
      </g>
      {/* Floor line */}
      <line x1="16" y1="122" x2="204" y2="122" stroke="#28332C" strokeWidth="2" />
    </>
  );
}

function renderDiagram(id: string) {
  switch (id) {
    // Bench Press (Flat Barbell)
    case 'p-1':
      return (
        <g>
          {/* Bench */}
          <rect x="64" y="88" width="90" height="7" rx="3" fill={STEEL} />
          <line x1="78" y1="95" x2="78" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="140" y1="95" x2="140" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Athlete lying */}
          <circle cx="72" cy="76" r="8" fill={BODY} />
          <line x1="80" y1="81" x2="126" y2="83" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          {/* Target chest highlight */}
          <ellipse cx="96" cy="79" rx="11" ry="6" fill={LIME} />
          {/* Legs */}
          <polyline points="126,83 154,89 160,119" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Arm pressing up */}
          <line x1="96" y1="78" x2="96" y2="44" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          {/* Barbell */}
          <line x1="68" y1="42" x2="124" y2="42" stroke={STEEL} strokeWidth="3.5" />
          <rect x="64" y="30" width="8" height="24" rx="2" fill={STEEL} />
          <rect x="120" y="30" width="8" height="24" rx="2" fill={STEEL} />
          {/* Vertical press arrow */}
          <line x1="142" y1="68" x2="142" y2="34" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Incline Dumbbell Press
    case 'p-2':
    case 'u-1':
      return (
        <g>
          {/* Incline Bench */}
          <line x1="72" y1="58" x2="118" y2="96" stroke={STEEL} strokeWidth="7" strokeLinecap="round" />
          <line x1="118" y1="96" x2="148" y2="96" stroke={STEEL} strokeWidth="6" strokeLinecap="round" />
          <line x1="86" y1="72" x2="86" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="132" y1="96" x2="132" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Athlete */}
          <circle cx="80" cy="48" r="8" fill={BODY} />
          <line x1="86" y1="58" x2="118" y2="87" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="98" cy="64" rx="10" ry="6" transform="rotate(-35 98 64)" fill={LIME} />
          <polyline points="118,87 148,90 156,120" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Arm & dumbbell */}
          <line x1="99" y1="62" x2="118" y2="32" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <rect x="110" y="23" width="16" height="8" rx="3" fill={STEEL} />
          {/* Arrow */}
          <line x1="138" y1="62" x2="150" y2="32" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Overhead Shoulder Press
    case 'p-3':
      return (
        <g>
          <circle cx="110" cy="40" r="8" fill={BODY} />
          <line x1="110" y1="49" x2="110" y2="84" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          {/* Shoulders highlight */}
          <circle cx="93" cy="54" r="6.5" fill={LIME} />
          <circle cx="127" cy="54" r="6.5" fill={LIME} />
          {/* Arms overhead */}
          <polyline points="93,54 84,38 88,22" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="127,54 136,38 132,22" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Dumbbells */}
          <rect x="78" y="16" width="18" height="7" rx="2.5" fill={STEEL} />
          <rect x="124" y="16" width="18" height="7" rx="2.5" fill={STEEL} />
          {/* Legs */}
          <line x1="104" y1="84" x2="98" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="116" y1="84" x2="122" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Arrows */}
          <line x1="65" y1="54" x2="65" y2="24" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <line x1="155" y1="54" x2="155" y2="24" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Lateral Raise
    case 'p-4':
    case 'u-4':
      return (
        <g>
          <circle cx="110" cy="34" r="8" fill={BODY} />
          <line x1="110" y1="43" x2="110" y2="82" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          {/* Lateral delts highlight */}
          <circle cx="92" cy="48" r="6.5" fill={LIME} />
          <circle cx="128" cy="48" r="6.5" fill={LIME} />
          {/* Arms out to sides */}
          <line x1="92" y1="48" x2="54" y2="54" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <line x1="128" y1="48" x2="166" y2="54" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <rect x="44" y="48" width="11" height="11" rx="3" fill={STEEL} />
          <rect x="165" y="48" width="11" height="11" rx="3" fill={STEEL} />
          {/* Legs */}
          <line x1="104" y1="82" x2="99" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="116" y1="82" x2="121" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Curved raise arrows */}
          <path d="M 60 88 Q 46 72 50 58" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <path d="M 160 88 Q 174 72 170 58" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Rope Triceps Pushdown
    case 'ft-1':
    case 'p-5':
      return (
        <g>
          {/* Cable stack */}
          <rect x="52" y="16" width="12" height="106" rx="2" fill={STEEL_DARK} />
          <line x1="58" y1="22" x2="108" y2="22" stroke={STEEL} strokeWidth="4" />
          <line x1="108" y1="22" x2="108" y2="68" stroke={STEEL} strokeWidth="2" />
          {/* Athlete */}
          <circle cx="136" cy="34" r="8" fill={BODY} />
          <line x1="136" y1="44" x2="132" y2="82" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Upper arm pinned & Triceps highlight */}
          <line x1="132" y1="46" x2="120" y2="68" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          {/* Forearm pushing down */}
          <line x1="120" y1="68" x2="106" y2="86" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
          {/* Rope handle */}
          <path d="M 108 68 L 102 86 M 108 68 L 114 86" stroke={LIME} strokeWidth="2.5" strokeLinecap="round" />
          {/* Legs */}
          <line x1="132" y1="82" x2="126" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="132" y1="82" x2="146" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Arrow down */}
          <line x1="92" y1="58" x2="92" y2="92" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Overhead Triceps Extension
    case 'ft-2':
      return (
        <g>
          <circle cx="110" cy="40" r="8" fill={BODY} />
          <line x1="110" y1="50" x2="110" y2="86" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          {/* Upper arms vertical with triceps highlight */}
          <line x1="100" y1="52" x2="100" y2="22" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          <line x1="120" y1="52" x2="120" y2="22" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          {/* Dumbbell held above */}
          <rect x="92" y="14" width="36" height="9" rx="3" fill={STEEL} />
          {/* Legs */}
          <line x1="104" y1="86" x2="98" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="116" y1="86" x2="122" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Up arrow */}
          <line x1="146" y1="48" x2="146" y2="18" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Skull Crushers
    case 'ft-3':
      return (
        <g>
          <rect x="60" y="88" width="96" height="7" rx="3" fill={STEEL} />
          <line x1="74" y1="95" x2="74" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="142" y1="95" x2="142" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <circle cx="72" cy="76" r="8" fill={BODY} />
          <line x1="80" y1="82" x2="128" y2="83" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          <polyline points="128,83 156,90 162,119" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Upper arm perpendicular + Triceps highlight */}
          <line x1="94" y1="80" x2="94" y2="50" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          {/* Forearm hinged toward forehead */}
          <line x1="94" y1="50" x2="70" y2="58" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="68" cy="58" r="6" fill={STEEL} />
          {/* Arc arrow */}
          <path d="M 74 44 Q 96 28 112 46" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Close-Grip Press / Dips
    case 'ft-4':
      return (
        <g>
          {/* Parallel dip bars */}
          <line x1="76" y1="58" x2="144" y2="58" stroke={STEEL} strokeWidth="5" strokeLinecap="round" />
          <line x1="78" y1="58" x2="78" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="142" y1="58" x2="142" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Athlete dipping */}
          <circle cx="110" cy="30" r="8" fill={BODY} />
          <line x1="110" y1="39" x2="110" y2="76" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Arms bending with triceps highlight */}
          <polyline points="100,43 90,54 96,58" fill="none" stroke={LIME} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="120,43 130,54 124,58" fill="none" stroke={LIME} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="110,76 112,96 102,106" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Arrows */}
          <line x1="56" y1="78" x2="56" y2="42" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Wrist Curl (Inner Forearms)
    case 'ft-5':
      return (
        <g>
          {/* Bench support */}
          <rect x="64" y="84" width="92" height="10" rx="3" fill={STEEL} />
          <line x1="80" y1="94" x2="80" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="140" y1="94" x2="140" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Enlarged forearm resting on bench */}
          <line x1="68" y1="78" x2="132" y2="78" stroke={LIME} strokeWidth="10" strokeLinecap="round" />
          {/* Hand curling upward */}
          <polyline points="132,78 152,66" fill="none" stroke={BODY} strokeWidth="7" strokeLinecap="round" />
          {/* Dumbbell/Barbell end */}
          <circle cx="156" cy="63" r="10" fill={STEEL} />
          <circle cx="156" cy="63" r="3" fill={LIME} />
          {/* Curl arrow */}
          <path d="M 174 86 Q 182 68 170 50" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Reverse Wrist Curl (Outer Forearms)
    case 'ft-6':
      return (
        <g>
          <rect x="64" y="84" width="92" height="10" rx="3" fill={STEEL} />
          <line x1="80" y1="94" x2="80" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="140" y1="94" x2="140" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Forearm palm-down */}
          <line x1="68" y1="77" x2="132" y2="77" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="102" cy="73" rx="22" ry="5" fill={LIME} />
          <polyline points="132,77 152,61" fill="none" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="156" cy="58" r="9" fill={STEEL} />
          <path d="M 174 82 Q 180 62 168 46" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Reverse Curl (Upper Forearms / Brachioradialis)
    case 'ft-7':
      return (
        <g>
          <circle cx="102" cy="34" r="8" fill={BODY} />
          <line x1="102" y1="44" x2="102" y2="82" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <line x1="102" y1="48" x2="104" y2="72" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          {/* Forearm curling up highlighted */}
          <line x1="104" y1="72" x2="132" y2="56" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          <circle cx="136" cy="54" r="8" fill={STEEL} />
          <line x1="99" y1="82" x2="94" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="105" y1="82" x2="112" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <path d="M 142 82 Q 154 68 148 48" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Farmer's Carry
    case 'ft-8':
    case 'fin-ath':
      return (
        <g>
          <circle cx="108" cy="32" r="8" fill={BODY} />
          <line x1="108" y1="42" x2="106" y2="80" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Arms holding heavy dumbbells */}
          <line x1="100" y1="46" x2="92" y2="82" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
          <line x1="116" y1="46" x2="124" y2="82" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
          <rect x="82" y="80" width="20" height="10" rx="3" fill={STEEL} />
          <rect x="114" y="80" width="20" height="10" rx="3" fill={STEEL} />
          {/* Walking legs */}
          <line x1="104" y1="80" x2="88" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="108" y1="80" x2="126" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Forward walk arrow */}
          <line x1="146" y1="54" x2="180" y2="54" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Dead Hang
    case 'ft-9':
      return (
        <g>
          {/* Pull-up bar */}
          <line x1="56" y1="22" x2="164" y2="22" stroke={STEEL} strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="14" x2="60" y2="24" stroke={STEEL_DARK} strokeWidth="4" />
          <line x1="160" y1="14" x2="160" y2="24" stroke={STEEL_DARK} strokeWidth="4" />
          {/* Arms gripping highlighted */}
          <line x1="94" y1="22" x2="98" y2="50" stroke={LIME} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="126" y1="22" x2="122" y2="50" stroke={LIME} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="94" cy="22" r="4" fill={LIME} />
          <circle cx="126" cy="22" r="4" fill={LIME} />
          {/* Hanging body */}
          <circle cx="110" cy="40" r="8" fill={BODY} />
          <line x1="110" y1="49" x2="110" y2="86" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          <line x1="104" y1="86" x2="102" y2="114" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="116" y1="86" x2="118" y2="114" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
        </g>
      );

    // Lat Pulldown / Pull-Up
    case 'pl-1':
    case 'u-2':
      return (
        <g>
          {/* Wide bar */}
          <line x1="66" y1="24" x2="154" y2="24" stroke={STEEL} strokeWidth="4" strokeLinecap="round" />
          <line x1="110" y1="12" x2="110" y2="24" stroke={STEEL} strokeWidth="2.5" />
          {/* Athlete pulling down */}
          <circle cx="110" cy="42" r="8" fill={BODY} />
          <path d="M 94 52 L 126 52 L 118 88 L 102 88 Z" fill={LIME} />
          <polyline points="94,52 78,40 74,26" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="126,52 142,40 146,26" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Seated bench */}
          <rect x="92" y="92" width="36" height="6" rx="2" fill={STEEL} />
          <line x1="110" y1="98" x2="110" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Down arrows */}
          <line x1="56" y1="30" x2="56" y2="66" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <line x1="164" y1="30" x2="164" y2="66" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Barbell Row
    case 'pl-2':
      return (
        <g>
          {/* Bent-over athlete */}
          <circle cx="144" cy="48" r="8" fill={BODY} />
          <line x1="138" y1="56" x2="98" y2="74" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          {/* Back highlight */}
          <ellipse cx="118" cy="60" rx="14" ry="5.5" transform="rotate(-24 118 60)" fill={LIME} />
          {/* Legs */}
          <polyline points="98,74 90,98 94,120" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Arm pulling barbell up */}
          <line x1="132" y1="58" x2="126" y2="96" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <circle cx="126" cy="98" r="10" fill={STEEL} />
          <circle cx="126" cy="98" r="3" fill={LIME} />
          {/* Up pull arrow */}
          <line x1="154" y1="98" x2="154" y2="68" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Seated Cable Row
    case 'pl-3':
      return (
        <g>
          {/* Cable pulley */}
          <rect x="44" y="60" width="12" height="62" rx="2" fill={STEEL_DARK} />
          <line x1="56" y1="74" x2="112" y2="74" stroke={STEEL} strokeWidth="2.5" />
          {/* Bench */}
          <rect x="92" y="96" width="66" height="6" rx="2" fill={STEEL} />
          {/* Athlete seated */}
          <circle cx="132" cy="46" r="8" fill={BODY} />
          <line x1="132" y1="56" x2="132" y2="88" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          <ellipse cx="136" cy="68" rx="6" ry="12" fill={LIME} />
          {/* Legs extended */}
          <line x1="132" y1="88" x2="86" y2="90" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Arm pulling handle */}
          <polyline points="128,60 112,74 96,74" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="112" y1="48" x2="144" y2="48" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Face Pulls
    case 'pl-4':
      return (
        <g>
          <rect x="48" y="20" width="12" height="102" rx="2" fill={STEEL_DARK} />
          <line x1="60" y1="40" x2="118" y2="40" stroke={STEEL} strokeWidth="2.5" />
          <circle cx="134" cy="36" r="8" fill={BODY} />
          <circle cx="141" cy="48" r="7" fill={LIME} />
          <line x1="134" y1="46" x2="134" y2="84" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <polyline points="134,50 112,42 98,40" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="132" y1="84" x2="122" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="136" y1="84" x2="148" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="88" y1="26" x2="124" y2="26" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // EZ Barbell Curl / Biceps+Triceps Superset
    case 'pl-5':
    case 'u-5':
      return (
        <g>
          <circle cx="104" cy="34" r="8" fill={BODY} />
          <line x1="104" y1="44" x2="104" y2="82" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          <ellipse cx="110" cy="58" rx="6" ry="10" fill={LIME} />
          <polyline points="104,48 106,72 132,58" fill="none" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="136" cy="56" r="8.5" fill={STEEL} />
          <line x1="101" y1="82" x2="96" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="107" y1="82" x2="114" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <path d="M 142 84 Q 156 68 148 48" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Barbell Squat
    case 'lg-1':
      return (
        <g>
          <circle cx="106" cy="40" r="8" fill={BODY} />
          {/* Barbell across shoulders */}
          <line x1="74" y1="48" x2="138" y2="48" stroke={STEEL} strokeWidth="3.5" />
          <rect x="68" y="36" width="8" height="24" rx="2" fill={STEEL} />
          <rect x="136" y="36" width="8" height="24" rx="2" fill={STEEL} />
          {/* Torso */}
          <line x1="106" y1="50" x2="94" y2="82" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Squatting thighs highlighted */}
          <line x1="94" y1="82" x2="126" y2="90" stroke={LIME} strokeWidth="9" strokeLinecap="round" />
          <line x1="126" y1="90" x2="114" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="164" y1="46" x2="164" y2="86" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Romanian Deadlift (RDL)
    case 'lg-2':
      return (
        <g>
          <circle cx="144" cy="52" r="8" fill={BODY} />
          <line x1="136" y1="58" x2="92" y2="68" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Hamstrings highlight */}
          <line x1="92" y1="68" x2="98" y2="118" stroke={LIME} strokeWidth="8.5" strokeLinecap="round" />
          {/* Arms holding bar close to legs */}
          <line x1="130" y1="60" x2="118" y2="96" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <circle cx="118" cy="100" r="10" fill={STEEL} />
          <line x1="66" y1="82" x2="66" y2="52" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Leg Press
    case 'lg-3':
    case 'lo-1':
      return (
        <g>
          {/* Sled platform */}
          <line x1="142" y1="30" x2="168" y2="62" stroke={STEEL} strokeWidth="6" strokeLinecap="round" />
          <rect x="150" y="34" width="14" height="20" rx="2" transform="rotate(-38 157 44)" fill={STEEL_DARK} />
          {/* Back pad */}
          <line x1="64" y1="62" x2="96" y2="96" stroke={STEEL} strokeWidth="7" strokeLinecap="round" />
          <circle cx="68" cy="52" r="8" fill={BODY} />
          <line x1="76" y1="60" x2="98" y2="88" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Pressing legs highlighted */}
          <polyline points="98,88 124,62 152,46" fill="none" stroke={LIME} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="120" y1="42" x2="148" y2="24" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Standing Calf Raise
    case 'lg-4':
      return (
        <g>
          <circle cx="110" cy="30" r="8" fill={BODY} />
          <line x1="110" y1="40" x2="110" y2="78" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          <line x1="104" y1="78" x2="102" y2="98" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="116" y1="78" x2="118" y2="98" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Calves highlight */}
          <line x1="102" y1="98" x2="102" y2="114" stroke={LIME} strokeWidth="7.5" strokeLinecap="round" />
          <line x1="118" y1="98" x2="118" y2="114" stroke={LIME} strokeWidth="7.5" strokeLinecap="round" />
          {/* Step block */}
          <rect x="86" y="114" width="48" height="8" rx="2" fill={STEEL} />
          <line x1="148" y1="110" x2="148" y2="84" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Plank + Cable Crunch / Recomp Finisher
    case 'lg-5':
    case 'fin-recomp':
      return (
        <g>
          {/* Plank straight body */}
          <circle cx="152" cy="86" r="8" fill={BODY} />
          <line x1="144" y1="90" x2="100" y2="98" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          {/* Core highlight */}
          <ellipse cx="118" cy="96" rx="18" ry="5.5" transform="rotate(-10 118 96)" fill={LIME} />
          <line x1="100" y1="98" x2="62" y2="118" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Forearm on floor */}
          <polyline points="140,92 140,118 160,118" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    // Single-Arm Dumbbell Row
    case 'u-3':
      return (
        <g>
          <rect x="64" y="84" width="84" height="7" rx="3" fill={STEEL} />
          <line x1="74" y1="91" x2="74" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="138" y1="91" x2="138" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Athlete bracing on bench */}
          <circle cx="144" cy="54" r="8" fill={BODY} />
          <line x1="136" y1="62" x2="94" y2="70" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="118" cy="62" rx="14" ry="5" transform="rotate(-10 118 62)" fill={LIME} />
          <line x1="136" y1="62" x2="136" y2="84" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <polyline points="94,70 86,84 86,120" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Pulling arm */}
          <line x1="126" y1="64" x2="120" y2="100" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <rect x="112" y="96" width="16" height="8" rx="3" fill={STEEL} />
          <line x1="158" y1="100" x2="158" y2="70" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Leg Curl Machine
    case 'lo-2':
      return (
        <g>
          <rect x="62" y="78" width="90" height="8" rx="3" fill={STEEL} />
          <line x1="80" y1="86" x2="80" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="136" y1="86" x2="136" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Athlete prone */}
          <circle cx="146" cy="64" r="8" fill={BODY} />
          <line x1="138" y1="71" x2="96" y2="73" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          {/* Hamstrings curling leg upward */}
          <line x1="96" y1="73" x2="72" y2="73" stroke={LIME} strokeWidth="8" strokeLinecap="round" />
          <line x1="72" y1="73" x2="84" y2="40" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <circle cx="86" cy="40" r="6" fill={STEEL} />
          <path d="M 52 72 Q 52 44 76 34" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Walking Lunges
    case 'lo-3':
      return (
        <g>
          <circle cx="110" cy="34" r="8" fill={BODY} />
          <line x1="110" y1="44" x2="108" y2="80" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Dumbbells at sides */}
          <line x1="108" y1="48" x2="106" y2="80" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="98" y="76" width="16" height="8" rx="3" fill={STEEL} />
          {/* Front lunge leg highlighted */}
          <polyline points="108,80 138,88 136,120" fill="none" stroke={LIME} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Back knee near floor */}
          <polyline points="108,80 86,104 66,118" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="154" y1="68" x2="154" y2="96" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Hanging Leg Raise
    case 'lo-4':
      return (
        <g>
          <line x1="68" y1="18" x2="152" y2="18" stroke={STEEL} strokeWidth="5" strokeLinecap="round" />
          <line x1="94" y1="18" x2="98" y2="44" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <line x1="126" y1="18" x2="122" y2="44" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <circle cx="110" cy="34" r="8" fill={BODY} />
          <line x1="110" y1="44" x2="110" y2="78" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Core highlight */}
          <ellipse cx="110" cy="68" rx="6" ry="10" fill={LIME} />
          {/* Legs raised forward */}
          <line x1="110" y1="78" x2="154" y2="74" stroke={LIME} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M 122 110 Q 152 108 158 84" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Cut Finisher: Incline Walk / Jump Rope
    case 'fin-cut':
      return (
        <g>
          <circle cx="118" cy="34" r="8" fill={BODY} />
          <line x1="114" y1="44" x2="104" y2="78" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <polyline points="104,78 128,96 132,118" fill="none" stroke={LIME} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="104,78 86,98 76,118" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Incline treadmill deck */}
          <line x1="58" y1="120" x2="162" y2="96" stroke={STEEL} strokeWidth="5" strokeLinecap="round" />
          <line x1="146" y1="54" x2="176" y2="46" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Hammer Curl (Forearm Brachioradialis)
    case 'fa-hammer':
      return (
        <g>
          <circle cx="102" cy="34" r="8" fill={BODY} />
          <line x1="102" y1="44" x2="102" y2="82" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <line x1="102" y1="48" x2="104" y2="72" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          {/* Neutral grip forearm highlighted */}
          <line x1="104" y1="72" x2="132" y2="52" stroke={LIME} strokeWidth="6.5" strokeLinecap="round" />
          {/* Vertical dumbbell */}
          <rect x="130" y="40" width="9" height="22" rx="3" fill={STEEL} />
          <line x1="99" y1="82" x2="94" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="105" y1="82" x2="112" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <path d="M 148 82 Q 160 64 150 42" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Wrist Pronation / Supination Twist
    case 'fa-twist':
      return (
        <g>
          <rect x="54" y="84" width="96" height="10" rx="3" fill={STEEL} />
          <line x1="72" y1="94" x2="72" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="134" y1="94" x2="134" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Forearm resting */}
          <line x1="60" y1="78" x2="136" y2="78" stroke={LIME} strokeWidth="10" strokeLinecap="round" />
          {/* Rotating hand + dumbbell bar */}
          <line x1="148" y1="78" x2="148" y2="44" stroke={STEEL} strokeWidth="5" strokeLinecap="round" />
          <rect x="140" y="34" width="16" height="11" rx="3" fill={STEEL} />
          <circle cx="148" cy="78" r="7" fill={BODY} />
          {/* Curved rotation arrows */}
          <path d="M 122 50 Q 148 22 174 50" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <path d="M 176 58 Q 148 30 120 58" fill="none" stroke={LIME} strokeWidth="1.5" strokeOpacity="0.6" />
        </g>
      );

    // Cable Chest Fly (Bulk extra)
    case 'p-6':
      return (
        <g>
          <circle cx="110" cy="36" r="8" fill={BODY} />
          <line x1="110" y1="45" x2="110" y2="82" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
          {/* Chest highlight */}
          <ellipse cx="110" cy="58" rx="14" ry="8" fill={LIME} />
          {/* Arms sweeping inward */}
          <path d="M 94 52 Q 66 56 54 66" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <path d="M 126 52 Q 154 56 166 66" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <line x1="34" y1="24" x2="54" y2="66" stroke={STEEL} strokeWidth="2" />
          <line x1="186" y1="24" x2="166" y2="66" stroke={STEEL} strokeWidth="2" />
          <line x1="104" y1="82" x2="98" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="116" y1="82" x2="122" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <path d="M 64 80 Q 86 90 102 72" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <path d="M 156 80 Q 134 90 118 72" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Straight-Arm Pulldown (Bulk extra)
    case 'pl-6':
      return (
        <g>
          <rect x="46" y="16" width="12" height="106" rx="2" fill={STEEL_DARK} />
          <line x1="58" y1="22" x2="98" y2="54" stroke={STEEL} strokeWidth="2.5" />
          <circle cx="136" cy="40" r="8" fill={BODY} />
          <line x1="132" y1="49" x2="118" y2="82" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Lats highlight */}
          <ellipse cx="122" cy="66" rx="7" ry="13" transform="rotate(20 122 66)" fill={LIME} />
          {/* Straight arms pulling down */}
          <line x1="128" y1="52" x2="98" y2="54" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <line x1="118" y1="82" x2="110" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="118" y1="82" x2="132" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <path d="M 86 48 Q 86 78 108 92" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Leg Extension (Bulk extra)
    case 'lg-6':
      return (
        <g>
          {/* Seat */}
          <line x1="72" y1="48" x2="78" y2="86" stroke={STEEL} strokeWidth="7" strokeLinecap="round" />
          <line x1="78" y1="86" x2="122" y2="86" stroke={STEEL} strokeWidth="7" strokeLinecap="round" />
          <line x1="94" y1="86" x2="94" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          {/* Athlete seated */}
          <circle cx="80" cy="40" r="8" fill={BODY} />
          <line x1="82" y1="50" x2="90" y2="80" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Quads extended highlighted */}
          <line x1="90" y1="80" x2="126" y2="80" stroke={LIME} strokeWidth="9" strokeLinecap="round" />
          <line x1="126" y1="80" x2="158" y2="68" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="154" cy="76" r="6" fill={STEEL} />
          <path d="M 138 112 Q 168 104 166 74" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Rear Delt Fly (Bulk extra)
    case 'u-6':
      return (
        <g>
          <circle cx="136" cy="44" r="8" fill={BODY} />
          <line x1="130" y1="52" x2="94" y2="74" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <circle cx="122" cy="54" r="6.5" fill={LIME} />
          <line x1="122" y1="54" x2="156" y2="44" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <rect x="154" y="38" width="10" height="10" rx="2.5" fill={STEEL} />
          <polyline points="94,74 88,98 92,120" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 142 94 Q 166 76 164 52" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Barbell Hip Thrust (Bulk extra)
    case 'lo-5':
      return (
        <g>
          {/* Bench support */}
          <rect x="52" y="84" width="34" height="38" rx="3" fill={STEEL_DARK} />
          <circle cx="68" cy="68" r="8" fill={BODY} />
          {/* Torso & Glutes thrust upward */}
          <line x1="76" y1="74" x2="122" y2="74" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="116" cy="74" rx="14" ry="7.5" fill={LIME} />
          {/* Barbell over hips */}
          <circle cx="118" cy="68" r="10" fill={STEEL} />
          <circle cx="118" cy="68" r="3" fill={LIME} />
          {/* Bent leg planted */}
          <polyline points="122,74 152,82 156,120" fill="none" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="176" y1="98" x2="176" y2="62" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Push-Up
    case 'hm-push':
      return (
        <g>
          <circle cx="156" cy="74" r="7.5" fill={BODY} />
          <line x1="148" y1="78" x2="72" y2="108" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          <ellipse cx="132" cy="84" rx="12" ry="6" transform="rotate(-22 132 84)" fill={LIME} />
          <line x1="142" y1="84" x2="144" y2="120" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="72" y1="108" x2="58" y2="120" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="176" y1="60" x2="176" y2="96" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Knee / Modified Push-Up
    case 'hm-knee-push':
      return (
        <g>
          <circle cx="154" cy="70" r="7.5" fill={BODY} />
          <line x1="146" y1="75" x2="92" y2="108" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          <ellipse cx="132" cy="82" rx="11" ry="5.5" transform="rotate(-30 132 82)" fill={LIME} />
          <line x1="142" y1="82" x2="146" y2="120" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          {/* Knees resting on mat */}
          <polyline points="92,108 66,118" fill="none" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="92" cy="116" r="4" fill={STEEL} />
          <line x1="176" y1="58" x2="176" y2="94" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Bodyweight Squat
    case 'hm-squat':
      return (
        <g>
          <circle cx="110" cy="40" r="8" fill={BODY} />
          <line x1="106" y1="49" x2="94" y2="82" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          {/* Extended arms for balance */}
          <line x1="104" y1="54" x2="138" y2="54" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
          {/* Squatting quads/glutes highlighted */}
          <line x1="94" y1="82" x2="128" y2="90" stroke={LIME} strokeWidth="9" strokeLinecap="round" />
          <line x1="128" y1="90" x2="114" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="164" y1="48" x2="164" y2="88" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Reverse Lunge
    case 'hm-lunge':
      return (
        <g>
          <circle cx="110" cy="34" r="8" fill={BODY} />
          <line x1="110" y1="44" x2="108" y2="80" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <polyline points="108,80 140,86 138,120" fill="none" stroke={LIME} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="108,80 86,104 64,118" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="54" y1="68" x2="54" y2="100" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Glute Bridge
    case 'hm-glute':
      return (
        <g>
          <circle cx="64" cy="108" r="7.5" fill={BODY} />
          <line x1="72" y1="108" x2="118" y2="78" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="114" cy="80" rx="15" ry="7.5" transform="rotate(-24 114 80)" fill={LIME} />
          <polyline points="118,78 148,88 156,120" fill="none" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="114" y1="54" x2="114" y2="28" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Side-Lying Leg Lift / Hip Abduction
    case 'hm-abduct':
      return (
        <g>
          <circle cx="64" cy="96" r="7.5" fill={BODY} />
          <line x1="72" y1="100" x2="116" y2="106" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          {/* Bottom leg resting */}
          <line x1="116" y1="106" x2="162" y2="116" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          {/* Top leg lifted highlighted */}
          <line x1="116" y1="104" x2="158" y2="66" stroke={LIME} strokeWidth="7" strokeLinecap="round" />
          <path d="M 172 106 Q 178 82 164 60" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Plank
    case 'hm-plank':
      return (
        <g>
          <circle cx="152" cy="84" r="7.5" fill={BODY} />
          <line x1="144" y1="88" x2="96" y2="98" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          <ellipse cx="118" cy="95" rx="18" ry="5.5" transform="rotate(-11 118 95)" fill={LIME} />
          <line x1="96" y1="98" x2="60" y2="118" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <polyline points="140,92 140,118 160,118" fill="none" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    // Home Mountain Climbers
    case 'hm-climb':
      return (
        <g>
          <circle cx="152" cy="68" r="7.5" fill={BODY} />
          <line x1="146" y1="74" x2="88" y2="96" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="142" y1="78" x2="144" y2="120" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          {/* Driving knee highlighted */}
          <polyline points="88,96 122,86 118,108" fill="none" stroke={LIME} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="88" y1="96" x2="58" y2="118" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="104" y1="68" x2="132" y2="68" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Burpee / Step-back
    case 'hm-burpee':
      return (
        <g>
          <circle cx="110" cy="30" r="8" fill={BODY} />
          <line x1="110" y1="40" x2="110" y2="78" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <line x1="102" y1="44" x2="84" y2="20" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
          <line x1="118" y1="44" x2="136" y2="20" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
          <polyline points="110,78 96,100 100,118" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <polyline points="110,78 126,100 122,118" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="60" y1="68" x2="60" y2="28" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Low-Impact High-Knee March
    case 'hm-march':
      return (
        <g>
          <circle cx="110" cy="32" r="8" fill={BODY} />
          <line x1="110" y1="42" x2="108" y2="78" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <polyline points="108,78 136,78 136,104" fill="none" stroke={LIME} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="106" y1="78" x2="98" y2="120" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
          <line x1="158" y1="98" x2="158" y2="62" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Towel / Bottle Row
    case 'hm-row':
      return (
        <g>
          <circle cx="140" cy="48" r="8" fill={BODY} />
          <line x1="132" y1="56" x2="92" y2="74" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="114" cy="60" rx="14" ry="5.5" transform="rotate(-24 114 60)" fill={LIME} />
          <polyline points="92,74 86,98 90,120" fill="none" stroke={BODY} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="126" y1="60" x2="120" y2="96" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <rect x="114" y="92" width="12" height="16" rx="3" fill={STEEL} />
          <line x1="156" y1="96" x2="156" y2="64" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Superman Back Extension
    case 'hm-super':
      return (
        <g>
          <circle cx="152" cy="86" r="7.5" fill={BODY} />
          <path d="M 70 90 Q 112 114 146 92" fill="none" stroke={LIME} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="148" y1="88" x2="176" y2="76" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="70" y1="90" x2="46" y2="76" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="112" y1="100" x2="112" y2="68" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Bird-Dog
    case 'hm-birddog':
      return (
        <g>
          <circle cx="144" cy="70" r="7" fill={BODY} />
          <line x1="138" y1="76" x2="90" y2="82" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          {/* Extended opposite arm & leg highlighted */}
          <line x1="138" y1="76" x2="176" y2="68" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
          <line x1="90" y1="82" x2="46" y2="72" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          {/* Supporting arm & knee */}
          <line x1="132" y1="78" x2="130" y2="120" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <polyline points="92,82 92,116 74,118" fill="none" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    // Home Wall Sit
    case 'hm-wallsit':
      return (
        <g>
          {/* Wall */}
          <rect x="64" y="18" width="10" height="104" fill={STEEL_DARK} />
          <circle cx="88" cy="46" r="8" fill={BODY} />
          <line x1="84" y1="56" x2="84" y2="86" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <line x1="84" y1="86" x2="126" y2="86" stroke={LIME} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="126" y1="86" x2="126" y2="120" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
        </g>
      );

    // Home Forearms: Towel Wring
    case 'hf-towel':
      return (
        <g>
          <rect x="68" y="62" width="84" height="18" rx="9" fill={STEEL} />
          <line x1="72" y1="71" x2="148" y2="71" stroke={LIME} strokeWidth="3" strokeDasharray="6 4" />
          <circle cx="78" cy="71" r="10" fill={BODY} />
          <circle cx="142" cy="71" r="10" fill={BODY} />
          <path d="M 56 54 Q 68 34 90 48" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <path d="M 164 88 Q 152 108 130 94" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Forearms: Bottle Wrist Curl / Reverse Curl
    case 'hf-bottle':
    case 'hf-rev-bottle':
      return (
        <g>
          <rect x="58" y="84" width="90" height="10" rx="3" fill={STEEL} />
          <line x1="74" y1="94" x2="74" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="132" y1="94" x2="132" y2="122" stroke={STEEL_DARK} strokeWidth="5" />
          <line x1="64" y1="78" x2="128" y2="78" stroke={LIME} strokeWidth="10" strokeLinecap="round" />
          <polyline points="128,78 148,66" fill="none" stroke={BODY} strokeWidth="7" strokeLinecap="round" />
          {/* Water bottle */}
          <rect x="148" y="42" width="16" height="30" rx="4" fill={STEEL} stroke={LIME} strokeWidth="1.5" />
          <path d="M 176 86 Q 184 66 172 46" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Home Forearms: Fingertip Hold
    case 'hf-finger':
      return (
        <g>
          <circle cx="152" cy="70" r="7.5" fill={BODY} />
          <line x1="146" y1="76" x2="72" y2="108" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="142" y1="80" x2="144" y2="112" stroke={LIME} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="144" cy="118" r="5" fill={LIME} />
          <line x1="72" y1="108" x2="58" y2="120" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
        </g>
      );

    // Home Forearms: Grip Squeeze Burnout
    case 'hf-squeeze':
      return (
        <g>
          <line x1="64" y1="74" x2="118" y2="74" stroke={LIME} strokeWidth="11" strokeLinecap="round" />
          <circle cx="128" cy="74" r="14" fill={BODY} />
          <circle cx="128" cy="74" r="6" fill={LIME} />
          <line x1="148" y1="54" x2="168" y2="38" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <line x1="152" y1="74" x2="176" y2="74" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
          <line x1="148" y1="94" x2="168" y2="110" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );

    // Bulk Finisher: Stretching & Recovery
    case 'fin-bulk':
    default:
      return (
        <g>
          <circle cx="136" cy="52" r="8" fill={BODY} />
          <path d="M 128 58 Q 100 62 84 92" fill="none" stroke={LIME} strokeWidth="9" strokeLinecap="round" />
          <line x1="84" y1="92" x2="138" y2="114" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="128" y1="58" x2="156" y2="88" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <path d="M 88 46 Q 112 30 132 42" fill="none" stroke={ARROW} strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#azm-arrow)" />
        </g>
      );
  }
}

export function ExerciseIllustration({
  exerciseId,
  muscle,
  className = '',
}: ExerciseIllustrationProps) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#26312A] bg-[#0C100E] ${className}`}
      aria-label={muscle ? `رسم توضيحي لتمرين ${muscle}` : 'رسم توضيحي للتمرين'}
    >
      <svg
        viewBox="0 0 220 140"
        className="block h-full w-full"
        role="img"
        aria-label={muscle || 'تمرين'}
      >
        <ArrowDefs />
        <GridBackdrop />
        {renderDiagram(exerciseId)}
      </svg>
    </div>
  );
}

interface ExerciseDiagramModalProps {
  exercise: ExerciseItem;
  onClose: () => void;
}

export function ExerciseDiagramModal({ exercise, onClose }: ExerciseDiagramModalProps) {
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`رسم توضيحي لتمرين ${exercise.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#D4F542]/40 bg-[#151A17] p-5 text-[#F5F6F2] shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#D4F542]">{exercise.muscle}</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#F5F6F2]">{exercise.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] text-[#9EA8A1] hover:text-white"
            aria-label="إغلاق الرسم"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ExerciseIllustration
          exerciseId={exercise.id}
          muscle={exercise.muscle}
          className="mt-4 aspect-[220/140] w-full"
        />

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="font-mono-num rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-1.5 font-bold text-[#D4F542]">
            {exercise.sets}
          </span>
          <span className="font-mono-num rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-1.5 font-semibold text-[#CBD3CD]">
            الراحة: {exercise.rest}
          </span>
        </div>

        <p className="mt-4 border-r-2 border-[#D4F542] bg-[#0D100F]/80 px-3.5 py-2.5 text-sm leading-relaxed text-[#CBD3CD]">
          <span className="font-bold text-[#D4F542]">طريقة الأداء: </span>
          {exercise.tip}
        </p>
      </div>
    </div>
  );
}
