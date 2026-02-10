import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { Sun, Moon, Globe, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

const LANGUAGE_NAMES = {
  tr: "Turkce",
  en: "English",
  de: "Deutsch",
  es: "Espanol"
};

export default function Header() {
  const { lang } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { supportedLanguages } = useLanguage();

  const handleLanguageChange = (newLang) => {
    const pathParts = location.pathname.split("/");
    pathParts[1] = newLang;
    navigate(pathParts.join("/") || `/${newLang}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-border/50" data-testid="header">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link 
          to={`/${lang || "tr"}`} 
          className="flex items-center gap-2 group"
          data-testid="logo-link"
        >
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-primary-foreground" strokeWidth={1.5} />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">
            alisverisx
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9"
                data-testid="language-selector"
              >
                <Globe className="h-4 w-4" strokeWidth={1.5} />
                <span className="sr-only">Change language</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {supportedLanguages.map((langCode) => (
                <DropdownMenuItem
                  key={langCode}
                  onClick={() => handleLanguageChange(langCode)}
                  className={lang === langCode ? "bg-accent" : ""}
                  data-testid={`lang-option-${langCode}`}
                >
                  <span className="uppercase font-medium mr-2">{langCode}</span>
                  <span className="text-muted-foreground">{LANGUAGE_NAMES[langCode]}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme}
            className="h-9 w-9"
            data-testid="theme-toggle"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
