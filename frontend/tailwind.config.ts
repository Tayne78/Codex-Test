import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07111f",
        slateNight: "#0d1b2a",
        steel: "#1b263b",
        mist: "#b6c7db",
        sky: "#53c0ff",
        aurora: "#86efac",
      },
      boxShadow: {
        glow: "0 25px 60px rgba(29, 78, 216, 0.25)",
      },
      animation: {
        float: "float 8s ease-in-out infinite",
        pulseSlow: "pulse 2.4s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
