export type Skin = "web" | "whatsapp";

/** Color tokens per channel so cards look native in each preview. */
export const skinClasses = {
  web: {
    primary: "bg-brand-700 hover:bg-brand-800 text-white",
    primaryText: "text-brand-700",
    soft: "bg-brand-50 text-brand-800 ring-brand-200",
    selected: "bg-brand-700 text-white ring-brand-700",
    focus: "focus:border-brand-400 focus:ring-brand-100",
  },
  whatsapp: {
    primary: "bg-wa-700 hover:bg-wa-800 text-white",
    primaryText: "text-wa-700",
    soft: "bg-wa-50 text-wa-800 ring-wa-200",
    selected: "bg-wa-700 text-white ring-wa-700",
    focus: "focus:border-wa-500 focus:ring-wa-100",
  },
} as const;
