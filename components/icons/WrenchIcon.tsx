export default function WrenchIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <defs>
        <pattern id="stripes-a" patternUnits="userSpaceOnUse" width="24" height="24" patternTransform="rotate(45)">
          <rect width="24" height="24" fill="oklch(0.20 0.06 242)"></rect>
          <rect width="12" height="24" fill="oklch(0.25 0.09 238)"></rect>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#stripes-a)"></rect>
      <g transform="translate(50%,42%) rotate(-35)" fill="none" stroke="oklch(0.52 0.20 235 / 0.4)" strokeWidth="3%" strokeLinecap="round">
        <rect x="-4%" y="-18%" width="8%" height="36%" rx="4%"></rect>
        <rect x="-6%" y="-24%" width="12%" height="8%" rx="4%"></rect>
        <rect x="-6%" y="16%" width="12%" height="8%" rx="4%"></rect>
      </g>
    </svg>
  );
}
