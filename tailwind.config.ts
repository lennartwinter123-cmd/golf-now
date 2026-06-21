import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        golf: {
          green: "#2d5016",
          light: "#4a7c29",
          sand: "#c2b280",
          sky: "#87ceeb",
        },
      },
    },
  },
  plugins: [],
};
export default config;
