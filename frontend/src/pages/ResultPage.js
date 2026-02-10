import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "../context/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  Share2, 
  Copy, 
  Check,
  Target,
  Scale,
  Lightbulb,
  Tag,
  ExternalLink
} from "lucide-react";

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function ResultPage() {
  const { lang, slug } = useParams();
  const { t } = useLanguage();
  
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadPageData();
  }, [lang, slug]);

  const loadPageData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/page/${lang}/${slug}`);
      setPageData(response.data);
      
      // Update page title for SEO
      if (response.data?.title) {
        document.title = `${response.data.title} | alisverisx`;
      }
    } catch (error) {
      console.error("Failed to load page:", error);
      toast.error(t("error_message"));
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppShare = () => {
    if (!pageData) return;
    const text = encodeURIComponent(pageData.share_text);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleCopyText = async () => {
    if (!pageData) return;
    try {
      await navigator.clipboard.writeText(pageData.share_text);
      setCopied(true);
      toast.success(t("copied_success"));
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(t("error_message"));
    }
  };

  const handleNativeShare = async () => {
    if (!pageData || !navigator.share) return;
    try {
      await navigator.share({
        title: pageData.title,
        text: pageData.summary,
        url: pageData.share_url
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        handleCopyText();
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8" data-testid="result-loading">
        <Skeleton className="h-8 w-48 mb-8" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64 mb-8" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (!pageData) {
    return (
      <div className="container mx-auto px-4 py-16 text-center" data-testid="result-not-found">
        <h1 className="text-2xl font-bold mb-4">{t("no_results")}</h1>
        <Link to={`/${lang}`}>
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("home")}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" data-testid="result-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Page Title */}
      <h1 className="text-3xl sm:text-4xl font-bold mb-2" data-testid="result-title">
        {pageData.product}
      </h1>
      <p className="text-lg text-muted-foreground mb-8">{pageData.usage}</p>

      {/* Competitors Section */}
      {pageData.competitors?.length > 0 && (
        <section className="mb-10" data-testid="competitors-section">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" strokeWidth={1.5} />
            <h2 className="text-xl font-semibold">{t("competitors_title")}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {pageData.competitors.map((competitor, index) => (
              <Card key={index} className="text-center card-hover" data-testid={`competitor-${index}`}>
                <CardContent className="p-4">
                  <p className="font-medium text-sm">{competitor}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Comparison Section */}
      {pageData.comparisons?.length > 0 && (
        <section className="mb-10" data-testid="comparisons-section">
          <div className="flex items-center gap-2 mb-4">
            <Scale className="w-5 h-5 text-primary" strokeWidth={1.5} />
            <h2 className="text-xl font-semibold">{t("comparison_title")}</h2>
          </div>
          <div className="space-y-3 stagger-children">
            {pageData.comparisons.map((comparison, index) => (
              <Card key={index} className="comparison-card" data-testid={`comparison-${index}`}>
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-start gap-3">
                    <Badge variant="outline" className="shrink-0 self-start">
                      {comparison.criterion}
                    </Badge>
                    <div className="flex-1 grid md:grid-cols-2 gap-2 text-sm">
                      {comparison.main_advantage && (
                        <div className="flex items-start gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0" />
                          <span>{comparison.main_advantage}</span>
                        </div>
                      )}
                      {comparison.competitor_advantage && (
                        <div className="flex items-start gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          <span className="text-muted-foreground">{comparison.competitor_advantage}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Summary Section */}
      {pageData.summary && (
        <section className="mb-10" data-testid="summary-section">
          <Card className="border-2 border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lightbulb className="w-5 h-5 text-primary" strokeWidth={1.5} />
                {t("summary_title")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed">{pageData.summary}</p>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Share Section */}
      <section className="mb-10" data-testid="share-section">
        <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
          <Button 
            onClick={handleWhatsAppShare}
            className="share-btn share-btn-whatsapp"
            data-testid="share-whatsapp"
          >
            <ExternalLink className="w-4 h-4" />
            {t("share_whatsapp")}
          </Button>
          
          <Button 
            onClick={handleCopyText}
            className="share-btn share-btn-copy"
            data-testid="share-copy"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {t("copy_instagram")}
          </Button>
          
          {typeof navigator !== "undefined" && navigator.share && (
            <Button 
              onClick={handleNativeShare}
              className="share-btn share-btn-native"
              data-testid="share-native"
            >
              <Share2 className="w-4 h-4" />
              {t("share_native")}
            </Button>
          )}
        </div>
      </section>

      {/* Tags Section */}
      {pageData.tags?.length > 0 && (
        <section data-testid="tags-section">
          <div className="flex items-center gap-2 mb-4">
            <Tag className="w-5 h-5 text-primary" strokeWidth={1.5} />
            <h2 className="text-lg font-semibold">{t("tags")}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {pageData.tags.map((tag, index) => (
              <Link 
                key={index}
                to={`/${lang}/tag/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                data-testid={`result-tag-${index}`}
              >
                <Badge 
                  variant="secondary"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
