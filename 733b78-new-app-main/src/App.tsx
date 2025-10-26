import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./index.css";

function App() {
  return (
    <ErrorBoundary>
      <div className="min-h-screen">
        <RouterProvider router={router} />
      </div>
    </ErrorBoundary>
  );
}

export default App;