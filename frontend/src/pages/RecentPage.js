import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "../context/LanguageContext";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { ArrowLeft, Clock } from "lucide-react";

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function RecentPage() {
  const { lang } = useParams();
  const { t } = useLanguage();
  
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentPages();
    document.title = `${t("recent_searches")} | alisverisx`;
  }, [lang, t]);

  const loadRecentPages = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/recent/${lang}?limit=100`);
      setPages(response.data?.pages || []);
    } catch (error) {
      console.error("Failed to load recent:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8" data-testid="recent-loading">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" data-testid="recent-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="recent-back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Title */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Clock className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold" data-testid="recent-title">
            {t("recent_searches")}
          </h1>
          <p className="text-muted-foreground">
            {pages.length} {t("recent_searches").toLowerCase()}
          </p>
        </div>
      </div>

      {/* Pages List */}
      {pages.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
          {pages.map((page, index) => (
            <Link 
              key={page.slug}
              to={`/${lang}/${page.slug}`}
              data-testid={`recent-item-${index}`}
            >
              <Card className="card-hover h-full">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-1 line-clamp-1">{page.product}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{page.usage}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-8">{t("no_results")}</p>
      )}
    </div>
  );
}
