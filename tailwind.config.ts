import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        leaf: { DEFAULT: "var(--leaf)", deep: "var(--leaf-deep)", soft: "var(--leaf-soft)" },
        amber: "var(--amber)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        bg: "var(--bg)",
        surface: "var(--surface)",
        line: "var(--line)",
        danger: { DEFAULT: "var(--danger)", soft: "var(--danger-soft)" },
        // Fixed (not a --var) — the footer should always render dark
        // regardless of the light/dark toggle, same as Relief Care's own
        // "custom-dark-green". `bg-ink` broke this: --ink flips to a near-
        // white text color in dark mode, which turned the footer white.
        "footer-dark": "#241512",
      },
      fontFamily: {
        display: ["'Baloo Da 2'", "'Hind Siliguri'", "system-ui", "sans-serif"],
        body: ["'Hind Siliguri'", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
export default config;
