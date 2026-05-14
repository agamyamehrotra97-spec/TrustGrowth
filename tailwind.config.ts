import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#101C27",
          2: "#2D3F52",
          3: "#617A94",
          4: "#8EA5BB",
        },
        paper: {
          DEFAULT: "#FFFFFF",
          2: "#F4F7FA",
          3: "#E1EBF2",
          4: "#C5D4DF",
        },
        accent: {
          DEFAULT: "#1B5C3A",
          dim: "#134529",
          soft: "#EAF5EE",
        },
        signal: {
          green: "#16A34A",
          amber: "#D97706",
          red: "#DC2626",
        },
      },
      fontFamily: {
        serif: ['"Plus Jakarta Sans"', '"Helvetica Neue"', "system-ui", "sans-serif"],
        sans: ['"Plus Jakarta Sans"', '"Helvetica Neue"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        widest2: "0.14em",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulse2: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-up": "slideUp 0.6s ease-out forwards",
        "pulse-slow": "pulse2 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
