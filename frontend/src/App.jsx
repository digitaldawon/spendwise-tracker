
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthProvider";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: "var(--color-surface)", color: "var(--color-ink-900)" },
            success: { iconTheme: { primary: "var(--color-income-600)", secondary: "var(--color-on-brand)" } },
            error: { iconTheme: { primary: "var(--color-danger-600)", secondary: "var(--color-on-brand)" } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
