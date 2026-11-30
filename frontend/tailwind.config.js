/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ift: {
          primary: "var(--ift-primary)",
          secondary: "var(--ift-secondary)",
          white: "var(--ift-white)",
          background: "var(--ift-background)",
          text: "var(--ift-text)",
          border: "var(--ift-border)",
          muted: "var(--ift-muted)",
        },
      },
    },
  },
  plugins: [],
};
