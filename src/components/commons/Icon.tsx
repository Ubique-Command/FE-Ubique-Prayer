import type { ReactElement } from 'react';

interface IconDefinition {
  size: number;
  strokeWidth?: number;
  shape: ReactElement;
}

// PRAYER_icons_4x_v1.17의 동일한 도형은 한 번만 정의하고 색상은 부모로부터 상속한다.
const icons = {
  home: { size: 23, shape: <path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z" /> },
  book: { size: 23, shape: <path d="M12 5Q7 2 3 4v15q5-2 9 1 4-3 9-1V4q-4-2-9 1v15" /> },
  user: { size: 23, shape: <path d="M4 21v-2a8 8 0 0 1 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0" /> },
  back: { size: 23, shape: <path d="m15 5-7 7 7 7" /> },
  close: { size: 23, shape: <path d="m5 5 14 14M19 5 5 19" /> },
  filter: { size: 23, shape: <path d="M3 6h18M3 12h18M3 18h18M8 3v6M16 9v6M10 15v6" /> },
  pen: { size: 23, shape: <path d="m4 16-1 5 5-1L20 8l-4-4zM13 7l4 4" /> },
  pray: {
    size: 15,
    shape: <path d="M12 16V4c0-2-2-2-3 0L6 13l-3 4 4 4 5-5Zm0 0V4c0-2 2-2 3 0l3 9 3 4-4 4-5-5Z" />,
  },
  'pray-done': {
    size: 15,
    strokeWidth: 0,
    shape: <path d="M11.2 16V4c0-2-2.5-2-3.5 0L4.8 13 1.5 17l4.7 4.5 5-5.5Z M12.8 16V4c0-2 2.5-2 3.5 0l2.9 9 3.3 4-4.7 4.5-5-5.5Z" fill="currentColor" stroke="none" />,
  },
  bell: {
    size: 17,
    strokeWidth: 1.6,
    shape: <path d="M5 17h14l-2-4V8a5 5 0 0 0-10 0v5zM10 21h4" fill="currentColor" />,
  },
  heart: {
    size: 17,
    strokeWidth: 1.6,
    shape: <path d="M12 20 4 12C-2 5 7-1 12 6c5-7 14-1 8 6z" fill="currentColor" />,
  },
  right: { size: 17, shape: <path d="m9 5 7 7-7 7" /> },
  users: {
    size: 18,
    shape: <path d="M3 20v-1a6 6 0 0 1 12 0v1M13 4a3.5 3.5 0 1 1 0 7M9 11a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7M17 14a5 5 0 0 1 4 5v1" />,
  },
  calendar: { size: 16, shape: <path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4" /> },
  check: { size: 16, shape: <path d="m5 12 5 5L20 7" /> },
  lock: { size: 15, shape: <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" /> },
  search: { size: 18, shape: <path d="M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z" /> },
  send: { size: 20, strokeWidth: 2.2, shape: <path d="M12 19V5m-7 7 7-7 7 7" /> },
  news: { size: 23, shape: <path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5" /> },
  list: { size: 23, shape: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /> },

  // 전달된 세트에 없는 기존 UI의 도형
  chart: { size: 23, shape: <path d="M4 3v18h17M8 17v-5m5 5V7m5 10V4" /> },
  info: {
    size: 16,
    strokeWidth: 1.8,
    shape: (
      <g strokeLinecap="butt">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6m0-11v2" />
      </g>
    ),
  },
  more: {
    size: 24,
    shape: (
      <g fill="currentColor" stroke="none">
        <circle cx="5" cy="12" r="1.6" />
        <circle cx="12" cy="12" r="1.6" />
        <circle cx="19" cy="12" r="1.6" />
      </g>
    ),
  },
  'circle-dot': {
    size: 17,
    shape: (
      <>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="7" fill="currentColor" stroke="none" />
      </>
    ),
  },
};

export type IconName = keyof typeof icons;

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size, strokeWidth, className }: IconProps) {
  const icon: IconDefinition = icons[name];
  const dimension = size ?? icon.size;

  return (
    <svg
      className={className}
      width={dimension}
      height={dimension}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth ?? icon.strokeWidth ?? 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icon.shape}
    </svg>
  );
}
