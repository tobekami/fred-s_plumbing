export default function PipeShapes() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <defs>
        <pattern id="stripes-hero" patternUnits="userSpaceOnUse" width="28" height="28" patternTransform="rotate(135)">
          <rect width="28" height="28" fill="oklch(0.18 0.07 240)"></rect>
          <rect width="14" height="28" fill="oklch(0.22 0.08 238)"></rect>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#stripes-hero)"></rect>
      <rect x="12%" y="30%" width="8%" height="40%" rx="4%" fill="oklch(0.35 0.12 235 / 0.35)"></rect>
      <rect x="12%" y="30%" width="30%" height="8%" rx="4%" fill="oklch(0.35 0.12 235 / 0.35)"></rect>
      <circle cx="40%" cy="34%" r="4%" fill="none" stroke="oklch(0.52 0.20 235 / 0.3)" strokeWidth="1.5%"></circle>
      <rect x="60%" y="25%" width="8%" height="50%" rx="4%" fill="oklch(0.35 0.12 235 / 0.25)"></rect>
      <rect x="55%" y="55%" width="20%" height="8%" rx="4%" fill="oklch(0.35 0.12 235 / 0.25)"></rect>
      <circle cx="75%" cy="59%" r="4%" fill="none" stroke="oklch(0.52 0.20 235 / 0.25)" strokeWidth="1.5%"></circle>
    </svg>
  );
}
