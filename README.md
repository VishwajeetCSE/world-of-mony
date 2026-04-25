# World of Money 🌍💱

A premium, production-ready full-stack web application that visualizes global currency values and comparisons on an interactive world map.

## Core Features

- **Interactive World Map**: Powered by D3.js and React Simple Maps. Visualize the relative strength of global currencies.
- **Dynamic Color Scaling**: Heatmap represents the strength of each currency relative to the selected Base Currency.
- **Travel Value Calculator**: Select a destination country to immediately see how much 1000 of your Base Currency is worth there.
- **Sleek UI**: Premium dark-mode-first glassmorphism design using Tailwind CSS.

## Getting Started

The project is divided into two parts: `frontend` and `backend`.

### 1. Start the Backend

The backend fetches and aggregates live exchange rates from Frankfurter and country data from REST Countries.

```bash
cd backend
npm install
npm run dev
```

The backend runs on `http://localhost:5000`.

### 2. Start the Frontend

The frontend is a Vite + React application.

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`.

## Architecture

- **Frontend**: React, Vite, Tailwind CSS, `react-simple-maps`, `d3-scale`.
- **Backend**: Node.js, Express, Axios (for external APIs proxying).
- **APIs**: [REST Countries](https://restcountries.com/) (Country Data) & [Frankfurter](https://www.frankfurter.app/) (Open Source Exchange Rates).

## Future Implementations
- Time-based historical currency sliders.
- Advanced predictive analytics using AI.
- Multi-country side-by-side comparison.

