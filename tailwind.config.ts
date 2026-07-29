import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        vault: {
          void: "#050505",
          black: "#0A0A0B",
          panel: "#111113",
          elevated: "#17171A",
          border: "#232326",
          hair: "#2A2A2E",
          muted: "#6B6B70",
          subtle: "#9A9AA0",
          text: "#E9E9EC",
          bright: "#FFFFFF",
          graphite: "#1C1C1F",
          obsidian: "#0D0D0F"
        }
      },
      fontFamily: {
        display: ["Cabinet Grotesk", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      borderRadius: {
        xl2: "1.25rem"
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -8px rgba(0,0,0,0.6)",
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 20px 60px -20px rgba(0,0,0,0.8)",
        inner: "inset 0 1px 0 rgba(255,255,255,0.04)"
      },
      backdropBlur: {
        xs: "2px"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "0.7" }
        }
      },
      animation: {
        shimmer: "shimmer 2.5s linear infinite",
        pulseGlow: "pulseGlow 3s ease-in-out infinite"
      }
    }
  },
  plugins: []
} satisfies Config;
