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
