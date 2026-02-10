import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_BACKEND_URL;

const LanguageContext = createContext();

const SUPPORTED_LANGUAGES = ["tr", "en", "de", "es"];

const DEFAULT_TEXTS = {
  site_title: "AI Shopping Advisor",
  site_description: "Smart product comparison powered by AI",
  search_placeholder_product: "Enter product name or search term",
  search_placeholder_usage: "What will you use it for?",
  compare_button: "Compare",
  result_title: "Comparison Results",
  competitors_title: "Competitor Products",
  comparison_title: "Comparison Criteria",
  summary_title: "Final Recommendation",
  share_whatsapp: "Share on WhatsApp",
  copy_instagram: "Copy text for Instagram",
  share_native: "Share",
  popular_tags: "Popular Searches",
  recent_searches: "Recent Searches",
  view_all: "View All",
  no_results: "No results found",
  loading: "Analyzing...",
  error_message: "An error occurred. Please try again.",
  footer_privacy: "Privacy Policy",
  footer_about: "About",
  footer_contact: "Contact",
  copied_success: "Copied to clipboard!",
  home: "Home",
  back: "Back",
  tags: "Tags"
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("tr");
  const [texts, setTexts] = useState(DEFAULT_TEXTS);
  const [loading, setLoading] = useState(false);

  const loadLanguageTexts = async (langCode) => {
    if (!SUPPORTED_LANGUAGES.includes(langCode)) {
      langCode = "tr";
    }
    
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/lang/${langCode}`);
      if (response.data?.texts) {
        setTexts({ ...DEFAULT_TEXTS, ...response.data.texts });
      }
    } catch (error) {
      console.error("Failed to load language texts:", error);
      setTexts(DEFAULT_TEXTS);
    } finally {
      setLoading(false);
    }
  };

  const changeLang = (newLang) => {
    if (SUPPORTED_LANGUAGES.includes(newLang)) {
      setLang(newLang);
      loadLanguageTexts(newLang);
    }
  };

  useEffect(() => {
    loadLanguageTexts(lang);
  }, []);

  const t = (key) => texts[key] || key;

  return (
    <LanguageContext.Provider value={{ 
      lang, 
      setLang: changeLang, 
      texts, 
      t, 
      loading,
      supportedLanguages: SUPPORTED_LANGUAGES 
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
