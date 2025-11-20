/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom colors can be added here to match HabitNow
        primary: '#2196F3', // Example primary color
        accent: '#FF4081',  // Example accent color
        background: '#121212', // Dark mode background
        surface: '#1E1E1E',    // Card background
      }
    },
  },
  plugins: [],
}
