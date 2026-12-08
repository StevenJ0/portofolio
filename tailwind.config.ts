/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      // Values live in src/styles/globals.css (:root); Tailwind only references them.
      colors: {
        canvas: "var(--color-canvas)",
        paper: "var(--color-paper)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        olive: "var(--color-olive)",
        forest: "var(--color-forest)",
        line: "var(--color-line)",
        sand: "var(--color-sand)",
        red: "var(--color-red)",
      },
      fontFamily: {
        display: "var(--font-display)",
        body: "var(--font-body)",
        mono: "var(--font-mono)",
      },
      borderRadius: { sm: "var(--radius-sm)", md: "var(--radius-md)" },
    },
  },
  plugins: [],
}
