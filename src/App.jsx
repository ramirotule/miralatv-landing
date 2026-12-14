import { Route, Routes } from "react-router-dom";
import { AdminPage } from "./pages/AdminPage.jsx";
import { LandingPage } from "./pages/LandingPage.jsx";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
