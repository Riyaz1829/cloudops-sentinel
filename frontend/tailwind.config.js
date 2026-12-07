
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: "#0B1220",
        sidebar: "#0D1526",
        panel: "#111A2E",
        "panel-border": "#1F2C47",

        active: "#16254A",
        "active-border": "#2B4A8F",
        cyan: "#22D3EE",

        primary: "#2563EB",
        "primary-hover": "#1D4ED8",

        text: "#E6ECF8",
        muted: "#8FA0BF",

        healthy: "#34D399",
        "healthy-bg": "#0F3B2E",

        warning: "#FBBF24",
        "warning-bg": "#3F3210",

        critical: "#F87171",
        "critical-bg": "#431A1F",

        info: "#22D3EE",
        "info-bg": "#10304A",
      },

      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },

      width: {
        sidebar: "224px",
      },

      borderRadius: {
        card: "14px",
        button: "10px",
      },

      boxShadow: {
        panel: "0 8px 24px rgba(0,0,0,.25)",
      },
    },
  },
  plugins: [],
};
