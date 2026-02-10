import { Outlet, useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout() {
  const { lang } = useParams();
  const navigate = useNavigate();
  const { setLang, supportedLanguages } = useLanguage();

  useEffect(() => {
    if (lang && supportedLanguages.includes(lang)) {
      setLang(lang);
    } else if (lang && !supportedLanguages.includes(lang)) {
      navigate("/tr", { replace: true });
    }
  }, [lang, setLang, supportedLanguages, navigate]);

  return (
    <div className="min-h-screen flex flex-col transition-theme">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
