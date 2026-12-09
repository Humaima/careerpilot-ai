import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./ProtectedRoute";
import AppLayout from "./components/AppLayout";
import { useState } from "react";
import { useAuth } from "./AuthContext";
import CVUploader from "./components/CVUploader";
import CareerProfileGenerator from "./components/CareerProfileGenerator";
import { CareerDataProvider } from "./CareerDataContext";
import RecommendationsPage from "./pages/RecommendationsPage";
import JobAnalyzerPage from "./pages/JobAnalyzerPage";
import RoadmapPage from "./pages/RoadmapPage";

export default function App() {
  const navigate = useNavigate();
  const [cvText, setCvText] = useState("");
  const [cvFileName, setCvFileName] = useState("");
  const { user } = useAuth();

  // Clear the uploaded CV when the signed-in user changes, so the next
  // person to sign in on this browser doesn't see it.
  const [cvOwner, setCvOwner] = useState(user?.uid);
  if (cvOwner !== user?.uid) {
    setCvOwner(user?.uid);
    setCvText("");
    setCvFileName("");
  }

const handleCVExtracted = (text: string, fileName: string) => {
  setCvText(text);
  setCvFileName(fileName);
  console.log("Extracted from:", fileName);
  console.log("CV text:", text);
};

  return (
    <Routes>
      <Route path="/signin" element={<AuthPage mode="signin" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />

      {/* Signed-in pages share the sidebar and header from AppLayout. */}
      <Route
        element={
          <ProtectedRoute>
            <CareerDataProvider key={user?.uid ?? "signed-out"}>
              <AppLayout />
            </CareerDataProvider>
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={<DashboardPage onBuildProfile={() => navigate("/profile")} />}
        />

        <Route
          path="/profile"
          element={
            <div className="mx-auto max-w-4xl space-y-6 p-5 md:p-8">
              <CVUploader onTextExtracted={handleCVExtracted} />

              {cvText && (
                <details className="rounded-2xl border border-slate-200 bg-white p-6">
                  <summary className="cursor-pointer font-semibold">Extracted CV text</summary>
                  <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
                    {cvText}
                  </pre>
                </details>
              )}

              {/* key resets the generated profile when a new CV is uploaded */}
              <CareerProfileGenerator key={cvText} cvText={cvText} fileName={cvFileName} />
            </div>
          }
        />

        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/analyzer" element={<JobAnalyzerPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
