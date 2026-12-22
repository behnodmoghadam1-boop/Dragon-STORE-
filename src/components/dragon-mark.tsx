export default function DragonMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4.6 26.4C7.2 23.6 8.5 20.5 8.5 17.1C8.5 11.6 12.9 7 18.5 6.5C21.1 6.3 23.4 7 25.2 8.5L29 7.4L27.1 11.5L30 14.1L24.1 16.1C23.4 21.3 19.3 24.7 13.9 24.1C12.2 23.9 10.7 23.3 9.4 22.4C8.3 24 6.8 25.4 4.6 26.4Z"
        fill="currentColor"
      />
      <path
        d="M13.2 8.1L11.1 2.6L17 6.1M19.2 6.3L23.9 2.8L23.5 8.2"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.3 22.2C13.2 21.3 15.5 18.8 16.2 15.2"
        stroke="#75F0E7"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <circle cx="23.1" cy="12.5" r="1.15" fill="#10191D" />
      <path d="M27.3 16.2L29.3 17.4L26.8 18.1" stroke="#75F0E7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
