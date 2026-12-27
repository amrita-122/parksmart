/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand coral. `text` is the darker shade for small coral text on white (AA contrast).
        brand: {
          DEFAULT: "#EB4A41",
          hover: "#D63D35",
          tint: "#FEEDEB",
          text: "#CF382F",
        },
        ink: {
          DEFAULT: "#1F2430", // primary text, dark buttons
          2: "#4B5563",       // secondary text
        },
        muted: "#6B7280",     // helper / meta text
        faint: "#9CA3AF",     // placeholders, disabled icons
        page: "#F5F6F8",      // app background
        card: "#FFFFFF",
        field: "#F3F4F6",     // input fill
        line: "#ECEEF2",      // hairline borders
        occupied: "#94A3B8",  // map/legend: occupied spot
        you: "#2F5BEA",       // your-location dot
        success: { DEFAULT: "#10B981", tint: "#E6F8F1", text: "#047857" },
        warning: { DEFAULT: "#F59E0B", tint: "#FEF3DC", text: "#B45309" },
        danger: { DEFAULT: "#DC2626", tint: "#FDECEC", text: "#B91C1C" },
      },
      fontFamily: {
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        xl: "16px",
        "2xl": "20px",
        sheet: "28px",
      },
      boxShadow: {
        soft: "0 2px 12px rgba(31, 36, 48, 0.06)",
        float: "0 12px 40px rgba(31, 36, 48, 0.16)",
      },
      keyframes: {
        "slide-up": {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "slide-up": "slide-up 0.22s ease-out",
        "fade-in": "fade-in 0.18s ease-out",
      },
    },
  },
  plugins: [],
}
