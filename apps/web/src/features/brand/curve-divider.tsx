interface CurveDividerProps {
  className?: string;
}

// Transición curva de la página 4; el relleno hereda el color de la sección siguiente.
export function CurveDivider({ className }: CurveDividerProps) {
  return (
    <svg
      viewBox="0 0 1440 96"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M0 52C240 12 480 4 720 28s480 48 720 12v56H0Z"
        fill="currentColor"
      />
    </svg>
  );
}
