import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ArrowLeft, Mail, Globe, MessageCircle } from "lucide-react";

const CONTACT_CONTENT = {
  tr: {
    title: "Iletisim",
    intro: "Sorulariniz, onerileriniz veya geri bildirimleriniz icin bizimle iletisime gecebilirsiniz.",
    email: "info@alisverisx.com",
    website: "www.alisverisx.com",
    social: "Sosyal medyada bizi takip edin"
  },
  en: {
    title: "Contact",
    intro: "You can contact us for your questions, suggestions, or feedback.",
    email: "info@alisverisx.com",
    website: "www.alisverisx.com",
    social: "Follow us on social media"
  },
  de: {
    title: "Kontakt",
    intro: "Sie konnen uns fur Ihre Fragen, Vorschlage oder Feedback kontaktieren.",
    email: "info@alisverisx.com",
    website: "www.alisverisx.com",
    social: "Folgen Sie uns in den sozialen Medien"
  },
  es: {
    title: "Contacto",
    intro: "Puede contactarnos para sus preguntas, sugerencias o comentarios.",
    email: "info@alisverisx.com",
    website: "www.alisverisx.com",
    social: "Siguenos en las redes sociales"
  }
};

export default function ContactPage() {
  const { lang } = useParams();
  const { t } = useLanguage();
  
  const content = CONTACT_CONTENT[lang] || CONTACT_CONTENT.en;

  return (
    <div className="container mx-auto px-4 py-8" data-testid="contact-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="contact-back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Title */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <MessageCircle className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold" data-testid="contact-title">
          {content.title}
        </h1>
      </div>

      {/* Intro */}
      <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
        {content.intro}
      </p>

      {/* Contact Cards */}
      <div className="grid gap-6 md:grid-cols-2 max-w-2xl">
        <Card className="card-hover" data-testid="contact-email">
          <CardHeader className="pb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
              <Mail className="w-5 h-5 text-primary" strokeWidth={1.5} />
            </div>
            <CardTitle className="text-lg">E-mail</CardTitle>
          </CardHeader>
          <CardContent>
            <a 
              href={`mailto:${content.email}`}
              className="text-primary hover:underline"
            >
              {content.email}
            </a>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="contact-website">
          <CardHeader className="pb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
              <Globe className="w-5 h-5 text-primary" strokeWidth={1.5} />
            </div>
            <CardTitle className="text-lg">Website</CardTitle>
          </CardHeader>
          <CardContent>
            <a 
              href="https://www.alisverisx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {content.website}
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
