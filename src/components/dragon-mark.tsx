export default function DragonMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-grid place-items-center text-[25px] leading-none ${className}`}
    >
      🐲
    </span>
  );
}
