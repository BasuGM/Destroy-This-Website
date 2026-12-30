export function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="currentColor">
      <path d="M1 17Q1 2 16 2H35Q35 14 22 14H13V17H27Q27 28 13 28V35H1Z" />
    </svg>
  );
}
export const art = [
  <g key="loop" fill="none">
    {["black", "var(--coral)"].map((c, i) => (
      <path
        key={c}
        d="M15 142C140 205 216 41 138 32S37 181 151 157Q181 151 191 119"
        stroke={c}
        strokeWidth={i ? 24 : 30}
        strokeLinecap="round"
      />
    ))}
  </g>,
  <g key="star" fill="var(--lilac)">
    <path d="M85 5L114 60L165 21L147 82L210 88L153 122L190 174L128 153L119 213L88 161L33 193L54 135L4 123L52 92L17 42L79 61Z" />
    <path
      d="M97 82l-5 18m28-15-6 18m-30 8q7 24 31 11"
      fill="none"
      strokeWidth="5"
    />
  </g>,
  <g key="arrow">
    <path
      fill="var(--mint)"
      d="M9 183Q106 148 121 78L73 69L186 13L211 145L169 108Q132 187 10 203Z"
    />
    <path d="M20 153l24-12m-4 72 34-7" />
  </g>,
  <g key="paper">
    <path
      d="M89 153Q86 193 38 188M128 151L151 179L141 203M57 94Q9 92 15 139M164 99Q199 99 204 42"
      strokeWidth="6"
      fill="none"
    />
    <path
      fill="black"
      d="M41 176q-26-25-27-10t24 36zM132 200q30-12 40 10l-38 3z"
    />
    <path
      fill="var(--cream)"
      d="M32 25L136 11L183 45L167 155L38 173Q55 96 32 25Z"
    />
    <path fill="white" d="M136 11L132 55L183 45Z" />
    <path
      d="M81 71v19m25-22v19m-33 18q24 36 50-7"
      fill="none"
      strokeWidth="6"
    />
    <path d="M2 61h20M9 76h14M187 17l6 11m18-14-4 12" />
  </g>,
];
export function Drawing({ n }: { n: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 220"
      stroke="black"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {art[n]}
    </svg>
  );
}
const icons = [
  <g key="grab" fill="white">
    <path d="M15 38Q3 28 5 21Q7 17 14 24L11 10Q11 5 17 7L21 19L21 5Q25 0 29 6L29 19L33 8Q38 5 40 11L36 23Q44 13 46 21L37 39Z" />
    <path fill="#b7b5cf" d="M12 34Q32 38 44 20L36 39H16Z" stroke="none" />
    <rect x="13" y="36" width="25" height="8" rx="4" />
  </g>,
  <g key="bomb">
    <path d="M28 18Q28 3 39 9" fill="none" stroke="#e2944c" strokeWidth="4" />
    <path fill="#ffd258" d="M38 2l2 5 7-1-4 5 2 5-6-2-4 3 1-6-5-3 6-1z" />
    <circle cx="21" cy="28" r="17" fill="#39364a" />
    <path d="M6 31Q27 46 36 22A16 16 0 0 1 6 31" fill="#161424" stroke="none" />
    <path d="M10 25q2-7 9-8" stroke="white" strokeWidth="4" />
  </g>,
  <g key="cube" fill="#ae88ef">
    <path d="M6 20L24 12L42 20V37L24 46L6 37Z" />
    <path fill="#e4ceff" d="M6 20L24 12L42 20L24 29Z" />
    <path fill="#7454be" d="M24 29L42 20V37L24 46Z" />
    <path d="M10 4v8M23 1v6m14-2v7" stroke="white" />
  </g>,
  <g key="mag" transform="rotate(34 24 24)">
    <path
      d="M6 6H18V27A6 6 0 0 0 30 27V6H42V27A18 18 0 0 1 6 27Z"
      fill="#ff625b"
    />
    <path d="M6 6h12v10H6zm24 0h12v10H30z" fill="white" />
    <path d="M10 19v9q0 8 9 12" stroke="#ffbfa8" fill="none" />
  </g>,
  <g key="hole">
    <circle cx="24" cy="24" r="20" fill="#161421" />
    <path
      d="M4 29C-1 6 33-1 37 16C42 34 14 39 18 23Q21 16 26 22M43 17C52 42 14 53 10 32"
      fill="none"
      stroke="#82cbff"
      strokeWidth="5"
    />
    <path d="M6 16Q20-2 34 10M16 39Q34 47 43 28" stroke="white" fill="none" />
  </g>,
];
export function Icon({ n }: { n: number }) {
  return (
    <svg
      aria-hidden
      width="36"
      height="36"
      viewBox="0 0 48 48"
      stroke="#13111c"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {icons[n]}
    </svg>
  );
}
