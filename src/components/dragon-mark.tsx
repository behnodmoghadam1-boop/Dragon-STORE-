export default function DragonMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M7.1 24.7C6.4 21.3 8.5 18.4 12.1 16.8C12.4 12.9 15.4 10.1 19.2 9.8C22.1 9.6 24.7 10.8 26.1 13.2C29.7 13.4 32.5 15.7 33.3 19.1L39.5 22.4L34.1 25.3C33.5 30.5 29.7 34.3 24.7 35.1C20.8 35.7 17.4 34.2 15.2 31.7L10.3 32.9L12.1 28.9C9.7 28 8 26.6 7.1 24.7Z"
        fill="currentColor"
      />
      <path
        d="M17.3 10.8C15.2 6.7 15.8 4.7 20.5 8.2L23 10.5M25.4 11.6C28.4 7.5 31.1 7 30.6 12.4L30.2 14"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 22.9L4.1 21.2L6.6 25.6L2.7 27.1L10.9 28.4M29.9 17.3L35.5 14.2L33.3 20.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.1 28.7C18.2 28.2 20.2 26.8 21.3 24.3M17.9 32.4C20.9 32 22.8 30.7 24.1 28.4"
        stroke="#75F0E7"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M31.8 23.2L37 25.2L32.1 27.4M13.3 18.5L9.1 16.8"
        stroke="#75F0E7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M25.8 19.8C27.3 18.5 29.2 18.5 30.4 19.5" stroke="#10191D" strokeWidth="2.1" strokeLinecap="round"/>
      <circle cx="28.4" cy="20.2" r="1.2" fill="#10191D"/>
      <path d="M9.8 28.7L12.1 30.2L12.8 27.6" fill="#75F0E7"/>
      <path d="M34.2 30.5L39.1 32.2L35.2 33.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
