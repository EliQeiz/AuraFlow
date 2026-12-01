import type { SVGProps } from "react";

export function RibbonMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 84 52" fill="none" aria-hidden="true" {...props}>
      <path
        d="M42 26C31 9 22 6 14 11C-1 20 4 42 19 42C29 42 35 35 42 26C50 16 55 10 65 10C80 10 85 32 70 41C62 46 52 42 42 26Z"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42 26C50 16 55 10 65 10C80 10 85 32 70 41C62 46 52 42 42 26"
        stroke="#ff7838"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M30 39C34 36 38 31 42 26L50 17"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  );
}
