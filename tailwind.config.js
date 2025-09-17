/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        fontFamily: {
          bungee: ["Bungee", "sans-serif"],
          epundaSlab: ["Epunda Slab", "sans-serif"],
          cosetteTitre: ["Cosette Titre", "sans-serif"],
          bebasNeue: ["Bebas Neue", "sans-serif"],
          oswald: ["Oswald", "sans-serif"],
        },
      },
    },
    plugins: [],
  }
  