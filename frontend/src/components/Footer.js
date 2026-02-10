import { Link, useParams } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Sparkles } from "lucide-react";

export default function Footer() {
  const { lang } = useParams();
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card/50" data-testid="footer">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to={`/${lang || "tr"}`} className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" strokeWidth={1.5} />
              </div>
              <span className="font-bold text-lg">alisverisx</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              {t("site_description")}
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-3 text-sm">{t("tags")}</h4>
            <ul className="space-y-2">
              <li>
                <Link 
                  to={`/${lang || "tr"}/tags`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="footer-tags-link"
                >
                  {t("popular_tags")}
                </Link>
              </li>
              <li>
                <Link 
                  to={`/${lang || "tr"}/recent`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="footer-recent-link"
                >
                  {t("recent_searches")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-3 text-sm">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link 
                  to={`/${lang || "tr"}/privacy`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="footer-privacy-link"
                >
                  {t("footer_privacy")}
                </Link>
              </li>
              <li>
                <Link 
                  to={`/${lang || "tr"}/about`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="footer-about-link"
                >
                  {t("footer_about")}
                </Link>
              </li>
              <li>
                <Link 
                  to={`/${lang || "tr"}/contact`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="footer-contact-link"
                >
                  {t("footer_contact")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} alisverisx.com. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Powered by AI
          </p>
        </div>
      </div>
    </footer>
  );
}
