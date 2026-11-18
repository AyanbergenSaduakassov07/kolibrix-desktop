const base = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const CheckIcon = () => (
  <svg {...base}><path d="M3.5 8.5l3 3 6-7" /></svg>
);
export const AlertIcon = () => (
  <svg {...base} strokeWidth={1.75}><circle cx="8" cy="8" r="6.25" /><path d="M8 4.75v3.9M8 11.2v.05" /></svg>
);
export const FileIcon = () => (
  <svg {...base} strokeWidth={1.6}><path d="M4 1.75h5.2L12.5 5v9.25h-8.5z" /><path d="M9 1.75V5h3.5" /></svg>
);
export const PrintIcon = () => (
  <svg {...base} strokeWidth={1.6}><path d="M4.5 6V2h7v4M4.5 11.5h-2V6h11v5.5h-2M4.5 9h7v5h-7z" /></svg>
);
export const ChatIcon = () => (
  <svg {...base} strokeWidth={1.6}><path d="M2.5 3h11v7.5h-6l-3 2.5v-2.5h-2z" /></svg>
);
export const DownloadIcon = () => (
  <svg {...base} strokeWidth={1.8}><path d="M8 2v8M4.5 6.75L8 10.25l3.5-3.5M3 13.5h10" /></svg>
);
