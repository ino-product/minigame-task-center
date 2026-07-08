import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        arcade: {
          red: "#ff3158",
          gold: "#ffd15a",
          orange: "#ff8a1f",
          ink: "#291338",
          purple: "#6d3cff",
        },
      },
      boxShadow: {
        coin: "0 10px 30px rgba(255, 138, 31, 0.3)",
      },
    },
  },
  plugins: [],
};

export default config;
