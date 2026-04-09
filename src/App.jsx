import { useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { useFoodLog } from "./hooks/useFoodLog";
import { todayStr, compressImage, fileToBase64 } from "./lib/utils";
import { analyzeFood } from "./lib/api";

import { ToastProvider, useToast } from "./components/Toast";
import { OfflineBanner } from "./components/OfflineBanner";
import { InstallBanner } from "./components/InstallBanner";
import AuthGate from "./components/AuthGate";
import Layout from "./components/Layout";
import FoodInput from "./components/FoodInput";
import AnalysisReview from "./components/AnalysisReview";
import Dashboard from "./components/Dashboard";
import TrendsChart from "./components/TrendsChart";
import Settings from "./components/Settings";
import { PrivacyPage, TermsPage } from "./components/LegalPages";
import HowItWorksPage from "./components/HowItWorksPage";
import AboutPage from "./components/AboutPage";

function AppInner() {
  const { user, loading: authLoading, signInWithGoogle, signInWithEmail, signOut } = useAuth();
  const toast = useToast();

  const [view, setView] = useState("dashboard");
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [error, setError] = useState(null);
  const [remaining, setRemaining] = useState(null);

  // AI analysis state
  const [analysis, setAnalysis] = useState(null);
  const [currentImagePreview, setCurrentImagePreview] = useState(null);
  const [currentImageFile, setCurrentImageFile] = useState(null);
  const [currentText, setCurrentText] = useState("");

  const {
    entries,
    loading: entriesLoading,
    addEntry,
    deleteEntry,
    clearDay,
  } = useFoodLog(user?.id, selectedDate);

  // ─── Analyze Food ───
  const handleAnalyze = useCallback(async ({ text, imageFile, imagePreview }) => {
    if (!text?.trim() && !imageFile) {
      setError("Describe your food or upload an image first.");
      return;
    }

    setError(null);
    setCurrentText(text || "");
    setCurrentImagePreview(imagePreview || null);
    setCurrentImageFile(imageFile || null);
    setView("analyzing");

    try {
      let imageBase64 = null;
      let imageType = null;

      if (imageFile) {
        const compressed = await compressImage(imageFile);
        imageBase64 = await fileToBase64(compressed);
        imageType = "image/jpeg";
      }

      const result = await analyzeFood({ text, imageBase64, imageType });

      if (result.remaining !== undefined) {
        setRemaining(result.remaining);
      }

      setAnalysis(result);
      setView("review");
    } catch (err) {
      console.error("Analysis failed:", err);
      const msg = err.message || "Analysis failed. Try again.";
      setError(msg);
      toast?.error(msg);
      setView("input");
    }
  }, [toast]);

  // ─── Log Food ───
  const handleLog = useCallback(async (entryData) => {
    try {
      let storageFile = null;
      if (currentImageFile) {
        storageFile = await compressImage(currentImageFile);
      }

      await addEntry(
        { ...entryData, description: currentText, date: selectedDate },
        storageFile
      );

      toast?.success(`Logged ${entryData.food_name}`);

      // Reset
      setAnalysis(null);
      setCurrentImagePreview(null);
      setCurrentImageFile(null);
      setCurrentText("");
      setError(null);
      setView("dashboard");
    } catch (err) {
      console.error("Failed to log:", err);
      const msg = "Failed to save entry. Please try again.";
      setError(msg);
      toast?.error(msg);
    }
  }, [addEntry, currentImageFile, currentText, selectedDate, toast]);

  // ─── Discard ───
  const handleDiscard = useCallback(() => {
    setAnalysis(null);
    setCurrentImagePreview(null);
    setCurrentImageFile(null);
    setCurrentText("");
    setError(null);
    setView("input");
  }, []);

  // ─── Delete Entry ───
  const handleDelete = useCallback(async (id, imagePath) => {
    try {
      await deleteEntry(id, imagePath);
      toast?.success("Entry deleted.");
    } catch (err) {
      toast?.error("Delete failed.");
    }
  }, [deleteEntry, toast]);

  // ─── Clear Day ───
  const handleClearDay = useCallback(async () => {
    if (!confirm("Clear all entries for this date?")) return;
    try {
      await clearDay();
      toast?.success("Day cleared.");
    } catch (err) {
      toast?.error("Failed to clear day.");
    }
  }, [clearDay, toast]);

  // ─── Auth Loading ───
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-cream)" }}>
        <div className="text-center">
          <div className="text-4xl mb-3">🥗</div>
          <p className="text-sm" style={{ color: "var(--color-bark-muted)" }}>Loading...</p>
        </div>
      </div>
    );
  }

  // ─── Not Authenticated ───
  if (!user) {
    return <AuthGate onGoogle={signInWithGoogle} onEmail={signInWithEmail} />;
  }

  // ─── Main App ───
  return (
    <>
      <OfflineBanner />
      <InstallBanner />
      <Layout
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        activeView={view}
        onViewChange={setView}
        onSignOut={signOut}
      >
        {/* Rate limit indicator */}
        {remaining !== null && remaining <= 3 && view === "input" && (
          <div
            className="py-2 px-3 rounded-xl text-xs mb-4"
            style={{
              background: remaining === 0 ? "var(--color-danger-light)" : "var(--color-amber-light)",
              color: remaining === 0 ? "var(--color-danger)" : "#7A5A1A",
            }}
          >
            {remaining === 0
              ? "Daily analysis limit reached. Try again tomorrow."
              : `${remaining} analyses remaining today.`}
          </div>
        )}

        {view === "dashboard" && (
          <Dashboard
            user={user}
            entries={entries}
            loading={entriesLoading}
            onDelete={handleDelete}
            onClearDay={handleClearDay}
            onNavigateToInput={() => setView("input")}
          />
        )}

        {view === "input" && (
          <FoodInput onAnalyze={handleAnalyze} error={error} />
        )}

        {view === "analyzing" && (
          <div className="text-center py-16">
            <div className="flex gap-2 justify-center mb-5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: "var(--color-forest)",
                    animation: "pulse-dot 1.2s ease-in-out infinite",
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
              ))}
            </div>
            <p className="text-xl" style={{ fontFamily: "var(--font-serif)", color: "var(--color-forest)" }}>
              Analyzing your food...
            </p>
            <p className="text-xs mt-2" style={{ color: "var(--color-bark-muted)" }}>
              Estimating macros &amp; fat subtypes
            </p>
          </div>
        )}

        {view === "review" && analysis && (
          <AnalysisReview
            analysis={analysis}
            imagePreview={currentImagePreview}
            onLog={handleLog}
            onDiscard={handleDiscard}
          />
        )}

        {view === "trends" && (
          <TrendsChart userId={user.id} />
        )}

        {view === "settings" && (
          <Settings user={user} onClose={() => setView("dashboard")} />
        )}
      </Layout>
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<AppInner />} />
      </Routes>
    </ToastProvider>
  );
}
