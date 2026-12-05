import type { Config } from "tailwindcss";
export default {
  content: ["./{app,components}/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: Object.fromEntries(
        [
          "bg",
          "surface",
          "ink",
          "ink-muted",
          "ink-faint",
          "line",
          "accent",
          "soft",
          "signal",
        ].map((k) => [k, "var(--" + k + ")"]),
      ),
      fontFamily: { mono: ["var(--mono)"], sans: ["var(--sans)"] },
    },
  },
} satisfies Config;
