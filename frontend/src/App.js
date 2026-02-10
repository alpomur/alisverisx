import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { Toaster } from "./components/ui/sonner";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import ResultPage from "./pages/ResultPage";
import TagPage from "./pages/TagPage";
import RecentPage from "./pages/RecentPage";
import AllTagsPage from "./pages/AllTagsPage";
import PrivacyPage from "./pages/PrivacyPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import "./App.css";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            {/* Redirect root to default language */}
            <Route path="/" element={<LanguageRedirect />} />
            
            {/* Language-specific routes */}
            <Route path="/:lang" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="tag/:tagSlug" element={<TagPage />} />
              <Route path="tags" element={<AllTagsPage />} />
              <Route path="recent" element={<RecentPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path=":slug" element={<ResultPage />} />
            </Route>
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/tr" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="bottom-center" />
      </LanguageProvider>
    </ThemeProvider>
  );
}

// Language redirect component
function LanguageRedirect() {
  const supportedLangs = ["tr", "en", "de", "es"];
  const browserLang = navigator.language?.split("-")[0] || "tr";
  const targetLang = supportedLangs.includes(browserLang) ? browserLang : "tr";
  
  return <Navigate to={`/${targetLang}`} replace />;
}

export default App;
