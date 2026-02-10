import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "../context/LanguageContext";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { ArrowLeft, Tag as TagIcon } from "lucide-react";

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function TagPage() {
  const { lang, tagSlug } = useParams();
  const { t } = useLanguage();
  
  const [tagData, setTagData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTagData();
  }, [lang, tagSlug]);

  const loadTagData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/tag/${lang}/${tagSlug}`);
      setTagData(response.data);
      
      if (response.data?.tag) {
        document.title = `${response.data.tag} | alisverisx`;
      }
    } catch (error) {
      console.error("Failed to load tag:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8" data-testid="tag-loading">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (!tagData) {
    return (
      <div className="container mx-auto px-4 py-16 text-center" data-testid="tag-not-found">
        <h1 className="text-2xl font-bold mb-4">{t("no_results")}</h1>
        <Link to={`/${lang}`} className="text-primary hover:underline">
          {t("home")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" data-testid="tag-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="tag-back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Tag Title */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <TagIcon className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold" data-testid="tag-title">
            {tagData.tag}
          </h1>
          <p className="text-muted-foreground">
            {tagData.pages?.length || 0} {t("recent_searches").toLowerCase()}
          </p>
        </div>
      </div>

      {/* Pages List */}
      {tagData.pages?.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
          {tagData.pages.map((page, index) => (
            <Link 
              key={page.slug}
              to={`/${lang}/${page.slug}`}
              data-testid={`tag-page-${index}`}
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
