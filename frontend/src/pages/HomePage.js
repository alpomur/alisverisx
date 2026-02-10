import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Loader2, Search, Sparkles, ArrowRight, TrendingUp, Clock } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function HomePage() {
  const { lang } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [product, setProduct] = useState("");
  const [usage, setUsage] = useState("");
  const [loading, setLoading] = useState(false);
  const [popularTags, setPopularTags] = useState([]);
  const [recentPages, setRecentPages] = useState([]);

  useEffect(() => {
    loadPopularTags();
    loadRecentPages();
  }, [lang]);

  const loadPopularTags = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/tags/${lang}?limit=12`);
      setPopularTags(response.data?.tags || []);
    } catch (error) {
      console.error("Failed to load tags:", error);
    }
  };

  const loadRecentPages = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/recent/${lang}?limit=6`);
      setRecentPages(response.data?.pages || []);
    } catch (error) {
      console.error("Failed to load recent:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!product.trim() || !usage.trim()) {
      toast.error(t("error_message"));
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/compare`, {
        product: product.trim(),
        usage: usage.trim(),
        lang
      });

      if (response.data?.slug) {
        navigate(`/${lang}/${response.data.slug}`);
      }
    } catch (error) {
      console.error("Compare error:", error);
      toast.error(error.response?.data?.detail || t("error_message"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 hero-gradient overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Sparkles className="w-4 h-4" strokeWidth={1.5} />
              <span className="text-sm font-medium">AI-Powered Decisions</span>
            </div>
            
            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4" data-testid="hero-title">
              {t("site_title")}
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
              {t("site_description")}
            </p>

            {/* Search Form */}
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="compare-form">
              <Card className="border-2 border-border/50 shadow-lg">
                <CardContent className="p-6 space-y-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
                    <Input
                      type="text"
                      placeholder={t("search_placeholder_product")}
                      value={product}
                      onChange={(e) => setProduct(e.target.value)}
                      className="h-14 pl-12 text-lg rounded-xl"
                      disabled={loading}
                      data-testid="product-input"
                    />
                  </div>
                  
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder={t("search_placeholder_usage")}
                      value={usage}
                      onChange={(e) => setUsage(e.target.value)}
                      className="h-14 text-lg rounded-xl"
                      disabled={loading}
                      data-testid="usage-input"
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    size="lg"
                    className="w-full h-14 text-lg rounded-full font-semibold"
                    disabled={loading}
                    data-testid="compare-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        {t("loading")}
                      </>
                    ) : (
                      <>
                        {t("compare_button")}
                        <ArrowRight className="w-5 h-5 ml-2" strokeWidth={1.5} />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </form>
          </div>
        </div>
      </section>

      {/* Popular Tags Section */}
      {popularTags.length > 0 && (
        <section className="py-12 bg-muted/30" data-testid="popular-tags-section">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" strokeWidth={1.5} />
                <h2 className="text-xl font-semibold">{t("popular_tags")}</h2>
              </div>
              <Link 
                to={`/${lang}/tags`}
                className="text-sm text-primary hover:underline flex items-center gap-1"
                data-testid="view-all-tags"
              >
                {t("view_all")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="flex flex-wrap gap-2 stagger-children">
              {popularTags.map((tag) => (
                <Link 
                  key={tag.slug}
                  to={`/${lang}/tag/${tag.slug}`}
                  data-testid={`tag-${tag.slug}`}
                >
                  <Badge 
                    variant="secondary" 
                    className="px-4 py-2 text-sm cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    {tag.name}
                    <span className="ml-2 text-xs opacity-60">({tag.count})</span>
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Searches Section */}
      {recentPages.length > 0 && (
        <section className="py-12" data-testid="recent-searches-section">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" strokeWidth={1.5} />
                <h2 className="text-xl font-semibold">{t("recent_searches")}</h2>
              </div>
              <Link 
                to={`/${lang}/recent`}
                className="text-sm text-primary hover:underline flex items-center gap-1"
                data-testid="view-all-recent"
              >
                {t("view_all")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
              {recentPages.map((page) => (
                <Link 
                  key={page.slug}
                  to={`/${lang}/${page.slug}`}
                  data-testid={`recent-${page.slug}`}
                >
                  <Card className="card-hover h-full">
                    <CardContent className="p-4">
                      <h3 className="font-medium line-clamp-1 mb-1">{page.product}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">{page.usage}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
