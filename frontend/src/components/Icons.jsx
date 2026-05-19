const iconProps = { width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export function IconDashboard() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function IconPlus() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconList() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

export function IconSearch() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3-3" />
    </svg>
  );
}

export function IconShield() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M12 3l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V7l8-4z" />
    </svg>
  );
}

export function IconLogout() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

export function IconMenu() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function IconClose() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconSparkles() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M12 3l1.2 4.2L17.5 8.5l-4.3 1.2L12 14l-1.2-4.3L6.5 8.5l4.3-1.3L12 3zM5 17l.6 2.1L7.7 20l-2.1.6L5 23l-.6-2.4L2.3 20l2.1-.6L5 17zM19 15l.5 1.7 1.8.5-1.8.5L19 19l-.5-1.8-1.8-.5 1.8-.5L19 15z" />
    </svg>
  );
}
