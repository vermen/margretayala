interface OrnamentProps {
  className?: string;
}

// Flor de trazo propio inspirada en el motivo principal de la página 12 del manual.
export function FlorTrazo({ className }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 120 160"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M60 156c-1-22 1-42 0-64" />
      <path d="M60 124c-15 1-26-7-30-20 14-2 26 6 30 20Z" />
      <path d="M60 108c12 0 22-8 25-21-13-1-23 8-25 21Z" />
      <g>
        <path d="M60 52C48 38 48 20 60 9c12 11 12 29 0 43Z" />
        <path d="M60 52C48 38 48 20 60 9c12 11 12 29 0 43Z" transform="rotate(72 60 52)" />
        <path d="M60 52C48 38 48 20 60 9c12 11 12 29 0 43Z" transform="rotate(144 60 52)" />
        <path d="M60 52C48 38 48 20 60 9c12 11 12 29 0 43Z" transform="rotate(216 60 52)" />
        <path d="M60 52C48 38 48 20 60 9c12 11 12 29 0 43Z" transform="rotate(288 60 52)" />
      </g>
      <circle cx="60" cy="52" r="3.5" />
    </svg>
  );
}
