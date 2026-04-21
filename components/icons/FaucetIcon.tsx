export default function FaucetIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <defs>
        <pattern id="stripes-b" patternUnits="userSpaceOnUse" width="32" height="32" patternTransform="rotate(155)">
          <rect width="32" height="32" fill="oklch(0.17 0.055 248)"></rect>
          <rect width="16" height="32" fill="oklch(0.21 0.07 244)"></rect>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#stripes-b)"></rect>
      <g transform="translate(50%,45%)" fill="none" stroke="oklch(0.65 0.18 230 / 0.38)" strokeWidth="2.5%" strokeLinecap="round">
        <line x1="0" y1="-20%" x2="0" y2="0"></line>
        <line x1="-12%" y1="-8%" x2="12%" y2="-8%"></line>
        <line x1="0" y1="0" x2="0" y2="14%"></line>
        <line x1="-8%" y1="14%" x2="8%" y2="14%"></line>
        <circle cx="0" cy="22%" r="2%" fill="oklch(0.65 0.18 230 / 0.38)" stroke="none"></circle>
        <circle cx="-4%" cy="28%" r="1.5%" fill="oklch(0.65 0.18 230 / 0.28)" stroke="none"></circle>
      </g>
    </svg>
  );
}
