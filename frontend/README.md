# Operations console

This React and TypeScript app is the web interface for the Smart Warehouse Routing API.

From this directory, install dependencies and start the Vite development server:

```bash
npm ci
npm run dev
```

The app runs at <http://127.0.0.1:5173> and expects the API at `http://127.0.0.1:8000`. Start the backend from the repository root with `uvicorn app.main:app --reload`; Vite proxies `/api` requests to it.

Create a production build with `npm run build`. FastAPI serves the generated `dist` directory when it exists.
