/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'trello-blue': '#0079bf',
        'trello-green': '#5aac44',
        'list-bg': '#ebecf0',
        'card-bg': '#ffffff',
        'board-bg': '#0079bf',
      },
    },
  },
  plugins: [],
}
