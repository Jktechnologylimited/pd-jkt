import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { fontFamily: { sans: ["'Plus Jakarta Sans'", "sans-serif"], mono: ["'JetBrains Mono'", "monospace"] } } },
  plugins: [],
};
export default config;
