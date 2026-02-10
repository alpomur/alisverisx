import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ArrowLeft, Info, Sparkles, Target, Zap } from "lucide-react";

const ABOUT_CONTENT = {
  tr: {
    title: "Hakkimizda",
    intro: "alisverisx.com, yapay zeka destekli akilli alisveris kararlari almaniza yardimci olan bir platformdur.",
    sections: [
      {
        icon: "sparkles",
        title: "Misyonumuz",
        content: "Tuketicilerin dogru urun kararlarini hizlica almalarini saglamak. Saatlerce arastirma yapmak yerine, AI destekli karsilastirmalarla saniyeler icinde bilgi sahibi olun."
      },
      {
        icon: "target",
        title: "Nasil Calisir",
        content: "Arama yaptığınızda, yapay zeka motorumuz urun kategorisini ve kullanim amacini analiz eder. Ardindan rakip urunleri belirler ve onemli kriterlere gore karsilastirma yapar."
      },
      {
        icon: "zap",
        title: "Teknolojimiz",
        content: "OpenAI'nin GPT-4o-mini modeli kullanilarak gelistirilmis sistem, hizli ve doğru sonuclar uretir. Tamamen tarafsiz ve reklamsiz karsilastirmalar sunariz."
      }
    ]
  },
  en: {
    title: "About Us",
    intro: "alisverisx.com is a platform that helps you make smart shopping decisions powered by artificial intelligence.",
    sections: [
      {
        icon: "sparkles",
        title: "Our Mission",
        content: "To help consumers make the right product decisions quickly. Instead of hours of research, get informed in seconds with AI-powered comparisons."
      },
      {
        icon: "target",
        title: "How It Works",
        content: "When you search, our AI engine analyzes the product category and usage purpose. Then it identifies competitor products and compares them based on important criteria."
      },
      {
        icon: "zap",
        title: "Our Technology",
        content: "Developed using OpenAI's GPT-4o-mini model, the system produces fast and accurate results. We offer completely unbiased and ad-free comparisons."
      }
    ]
  },
  de: {
    title: "Uber Uns",
    intro: "alisverisx.com ist eine Plattform, die Ihnen hilft, intelligente Einkaufsentscheidungen mit kunstlicher Intelligenz zu treffen.",
    sections: [
      {
        icon: "sparkles",
        title: "Unsere Mission",
        content: "Verbrauchern zu helfen, schnell die richtigen Produktentscheidungen zu treffen. Anstatt stundenlang zu recherchieren, informieren Sie sich in Sekunden mit KI-gestutzten Vergleichen."
      },
      {
        icon: "target",
        title: "Wie Es Funktioniert",
        content: "Wenn Sie suchen, analysiert unsere KI-Engine die Produktkategorie und den Verwendungszweck. Dann identifiziert sie Konkurrenzprodukte und vergleicht sie anhand wichtiger Kriterien."
      },
      {
        icon: "zap",
        title: "Unsere Technologie",
        content: "Entwickelt mit OpenAIs GPT-4o-mini Modell, liefert das System schnelle und genaue Ergebnisse. Wir bieten vollig unvoreingenommene und werbefreie Vergleiche."
      }
    ]
  },
  es: {
    title: "Sobre Nosotros",
    intro: "alisverisx.com es una plataforma que te ayuda a tomar decisiones de compra inteligentes con inteligencia artificial.",
    sections: [
      {
        icon: "sparkles",
        title: "Nuestra Mision",
        content: "Ayudar a los consumidores a tomar las decisiones de producto correctas rapidamente. En lugar de horas de investigacion, informate en segundos con comparaciones impulsadas por IA."
      },
      {
        icon: "target",
        title: "Como Funciona",
        content: "Cuando buscas, nuestro motor de IA analiza la categoria del producto y el proposito de uso. Luego identifica productos competidores y los compara basandose en criterios importantes."
      },
      {
        icon: "zap",
        title: "Nuestra Tecnologia",
        content: "Desarrollado utilizando el modelo GPT-4o-mini de OpenAI, el sistema produce resultados rapidos y precisos. Ofrecemos comparaciones completamente imparciales y sin publicidad."
      }
    ]
  }
};

const ICONS = {
  sparkles: Sparkles,
  target: Target,
  zap: Zap
};

export default function AboutPage() {
  const { lang } = useParams();
  const { t } = useLanguage();
  
  const content = ABOUT_CONTENT[lang] || ABOUT_CONTENT.en;

  return (
    <div className="container mx-auto px-4 py-8" data-testid="about-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="about-back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Title */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Info className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold" data-testid="about-title">
          {content.title}
        </h1>
      </div>

      {/* Intro */}
      <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
        {content.intro}
      </p>

      {/* Content */}
      <div className="grid gap-6 md:grid-cols-3 max-w-5xl">
        {content.sections.map((section, index) => {
          const IconComponent = ICONS[section.icon] || Sparkles;
          return (
            <Card key={index} className="card-hover" data-testid={`about-section-${index}`}>
              <CardHeader className="pb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <IconComponent className="w-5 h-5 text-primary" strokeWidth={1.5} />
                </div>
                <CardTitle className="text-lg">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">{section.content}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
