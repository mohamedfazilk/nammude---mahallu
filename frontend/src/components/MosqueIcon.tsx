import type { SVGProps } from 'react';

export function MosqueIcon({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 3v2" />
      <path d="M7 11c0-3 2.2-5.5 5-6.2 2.8.7 5 3.2 5 6.2" />
      <path d="M4 20h16" />
      <path d="M5 20v-8h14v8" />
      <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
      <path d="M3 12h18" />
    </svg>
  );
}
