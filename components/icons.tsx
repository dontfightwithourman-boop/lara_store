import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowRight(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M3.5 10h12M11 5.5 15.5 10 11 14.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M6 14 14 6M7 6h7v7" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Search(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="9" cy="9" r="5.4" stroke="currentColor" strokeWidth="1.2" />
      <path d="m13.2 13.2 3.2 3.2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Bag(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4.4 6.5h11.2l-.9 9.1a1.4 1.4 0 0 1-1.4 1.2H6.7a1.4 1.4 0 0 1-1.4-1.2L4.4 6.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M7.6 8V5.7a2.4 2.4 0 0 1 4.8 0V8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M10 4.5v11M4.5 10h11" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Minus(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M4.5 10h11" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Star({ filled = true, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" {...props}>
      <path
        d="m10 2.9 2.1 4.4 4.8.6-3.5 3.3.9 4.7-4.3-2.3-4.3 2.3.9-4.7L2.6 7.9l4.8-.6L10 2.9Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="m4.5 10.5 3.4 3.4 7.6-8" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function Zoom(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="9" cy="9" r="5.4" stroke="currentColor" strokeWidth="1.2" />
      <path d="m13.2 13.2 3.2 3.2M6.6 9h4.8M9 6.6v4.8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Menu(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M3 6.5h14M3 13.5h14" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Play(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M7 4.8 15 10l-8 5.2V4.8Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function Truck(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2.5 5.5h8.4v8H2.5v-8Zm8.4 2.8h3l2.6 2.6v2.6h-5.6V8.3Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="14.6" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="13.6" cy="14.6" r="1.4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Sun(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="3.4" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M10 2.6v1.8M10 15.6v1.8M2.6 10h1.8M15.6 10h1.8M4.8 4.8l1.3 1.3M13.9 13.9l1.3 1.3M15.2 4.8l-1.3 1.3M6.1 13.9l-1.3 1.3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Moon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M16 12.4A6.6 6.6 0 0 1 7.6 4a6.6 6.6 0 1 0 8.4 8.4Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Globe(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.2" />
      <path d="M3.2 8h13.6M3.2 12h13.6" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M10 3a11 11 0 0 1 0 14M10 3a11 11 0 0 0 0 14"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function Shield(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M10 2.8 4.2 5v4.6c0 3.3 2.3 6.1 5.8 7.4 3.5-1.3 5.8-4.1 5.8-7.4V5L10 2.8Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="m7.4 10 1.8 1.8 3.4-3.6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Card(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <rect x="2.6" y="4.6" width="14.8" height="10.8" rx="1.6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M2.6 8.2h14.8M6 12.4h3.4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function ReturnArrow(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4.4 9.4A6 6 0 1 1 6 14.6M4.4 4.8v4.6h4.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Telegram(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="m17 3.4-2.4 13.2-4-3.1-2 2v-3.4l7-6.2-8.6 5-3.4-1.1L17 3.4Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Instagram(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <rect x="3.2" y="3.2" width="13.6" height="13.6" rx="4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="14" cy="6" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function Whatsapp(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M3.4 16.6l1-3a6.8 6.8 0 1 1 2.6 2.4l-3.6.6Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M7.4 6.8c.3 0 .6.6.8 1 .1.3-.5.6-.4.9.2.5 1 1.5 1.9 1.9.3.1.5-.5.8-.5.4 0 1 .5 1 .8 0 .4-.5.9-.9 1-.5.2-1.2 0-2.4-.7-1.3-.8-2-2-2.2-2.6-.2-.6.1-1.2.5-1.5.2-.2.5-.3.9-.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Sparkle(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M10 2.6 11.5 7 16 8.5 11.5 10 10 14.4 8.5 10 4 8.5 8.5 7 10 2.6Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M15.4 13.2 16 15l1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6.6-1.8Z" fill="currentColor" />
    </svg>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="m5.5 8 4.5 4.5L14.5 8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function User(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="10" cy="6.9" r="3.1" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M4.2 16.4c.6-2.8 2.9-4.4 5.8-4.4s5.2 1.6 5.8 4.4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SignOut(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M8 4.2H4.8v11.6H8" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8.6 10h7.2M13.2 7.4 15.8 10l-2.6 2.6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Eye(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2.4 10S5.2 5.4 10 5.4 17.6 10 17.6 10 14.8 14.6 10 14.6 2.4 10 2.4 10Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function EyeOff(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2.4 10S5.2 5.4 10 5.4c1.2 0 2.3.3 3.3.7M17.6 10s-2.8 4.6-7.6 4.6c-1.2 0-2.3-.3-3.3-.7"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="m3.4 3.4 13.2 13.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Lock(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <rect x="4.4" y="8.6" width="11.2" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7.2 8.6V6.8a2.8 2.8 0 0 1 5.6 0v1.8" stroke="currentColor" strokeWidth="1.2" />
      <path d="M10 11.6v2.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Spark(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M10 3.4v3.2M10 13.4v3.2M3.4 10h3.2M13.4 10h3.2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.6 5.6 7.1 7.1M12.9 12.9l1.5 1.5M14.4 5.6l-1.5 1.5M7.1 12.9l-1.5 1.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
