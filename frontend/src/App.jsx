import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";

import LoginPage    from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import GalleryPage  from "./pages/GalleryPage";
import ChatPage     from "./pages/ChatPage";
import PeoplePage   from "./pages/PeoplePage";
import DeliveryPage from "./pages/DeliveryPage";
import Layout       from "./components/Layout";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: "#0e1420", color: "#e8eaf2", border: "1px solid rgba(255,255,255,0.1)" },
          }}
        />
        <Routes>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }>
            <Route index        element={<DashboardPage />} />
            <Route path="gallery"  element={<GalleryPage />} />
            <Route path="chat"     element={<ChatPage />} />
            <Route path="people"   element={<PeoplePage />} />
            <Route path="delivery" element={<DeliveryPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
