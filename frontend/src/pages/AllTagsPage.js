import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "../context/LanguageContext";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { ArrowLeft, Tag } from "lucide-react";

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function AllTagsPage() {
  const { lang } = useParams();
  const { t } = useLanguage();
  
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTags();
    document.title = `${t("popular_tags")} | alisverisx`;
  }, [lang, t]);

  const loadTags = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/tags/${lang}?limit=100`);
      setTags(response.data?.tags || []);
    } catch (error) {
      console.error("Failed to load tags:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8" data-testid="all-tags-loading">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-10 w-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" data-testid="all-tags-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="tags-back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Title */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Tag className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold" data-testid="all-tags-title">
            {t("popular_tags")}
          </h1>
          <p className="text-muted-foreground">
            {tags.length} {t("tags").toLowerCase()}
          </p>
        </div>
      </div>

      {/* Tags Grid */}
      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-3 stagger-children">
          {tags.map((tag, index) => (
            <Link 
              key={tag.slug}
              to={`/${lang}/tag/${tag.slug}`}
              data-testid={`all-tag-${index}`}
            >
              <Badge 
                variant="secondary"
                className="px-4 py-2.5 text-base cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {tag.name}
                <span className="ml-2 text-xs opacity-60">({tag.count})</span>
              </Badge>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-8">{t("no_results")}</p>
      )}
    </div>
  );
}
