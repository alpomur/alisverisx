import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ArrowLeft, Shield } from "lucide-react";

const PRIVACY_CONTENT = {
  tr: {
    title: "Gizlilik Politikasi",
    sections: [
      {
        title: "Veri Toplama",
        content: "alisverisx.com, kullanicilarin arama sorgularini ve tercihlerini anonim olarak toplar. Kisisel bilgiler (isim, e-posta vb.) talep edilmez veya saklanmaz."
      },
      {
        title: "Cerezler",
        content: "Sitemiz, kullanici deneyimini iyilestirmek icin temel cerezler kullanir. Bu cerezler tema tercihi ve dil secimi gibi ayarlari hatirlamak icindir."
      },
      {
        title: "Ucuncu Taraf Hizmetleri",
        content: "Karsilastirma sonuclari uretmek icin OpenAI API kullaniyoruz. Arama sorgulariniz bu hizmetle paylasiliyor ancak kisisel verileriniz paylasılmiyor."
      },
      {
        title: "Veri Guvenligi",
        content: "Tum veriler sifreli baglanti (HTTPS) uzerinden iletilir. Verileriniz ucuncu taraflarla satilmaz veya paylasılmaz."
      }
    ]
  },
  en: {
    title: "Privacy Policy",
    sections: [
      {
        title: "Data Collection",
        content: "alisverisx.com collects user search queries and preferences anonymously. Personal information (name, email, etc.) is not requested or stored."
      },
      {
        title: "Cookies",
        content: "Our site uses essential cookies to improve user experience. These cookies are for remembering settings such as theme preference and language selection."
      },
      {
        title: "Third Party Services",
        content: "We use OpenAI API to generate comparison results. Your search queries are shared with this service, but your personal data is not shared."
      },
      {
        title: "Data Security",
        content: "All data is transmitted over encrypted connection (HTTPS). Your data is not sold or shared with third parties."
      }
    ]
  },
  de: {
    title: "Datenschutzrichtlinie",
    sections: [
      {
        title: "Datenerfassung",
        content: "alisverisx.com sammelt Benutzeranfragen und Praferenzen anonym. Personliche Daten (Name, E-Mail usw.) werden nicht angefordert oder gespeichert."
      },
      {
        title: "Cookies",
        content: "Unsere Website verwendet wesentliche Cookies zur Verbesserung der Benutzererfahrung. Diese Cookies dienen zum Speichern von Einstellungen wie Thema und Sprachauswahl."
      },
      {
        title: "Drittanbieter-Dienste",
        content: "Wir verwenden die OpenAI API um Vergleichsergebnisse zu generieren. Ihre Suchanfragen werden mit diesem Dienst geteilt, aber nicht Ihre personlichen Daten."
      },
      {
        title: "Datensicherheit",
        content: "Alle Daten werden uber verschlusselte Verbindung (HTTPS) ubertragen. Ihre Daten werden nicht verkauft oder mit Dritten geteilt."
      }
    ]
  },
  es: {
    title: "Politica de Privacidad",
    sections: [
      {
        title: "Recopilacion de Datos",
        content: "alisverisx.com recopila consultas de busqueda y preferencias de usuarios de forma anonima. No se solicita ni almacena informacion personal (nombre, correo electronico, etc.)."
      },
      {
        title: "Cookies",
        content: "Nuestro sitio utiliza cookies esenciales para mejorar la experiencia del usuario. Estas cookies son para recordar configuraciones como preferencia de tema y seleccion de idioma."
      },
      {
        title: "Servicios de Terceros",
        content: "Utilizamos la API de OpenAI para generar resultados de comparacion. Sus consultas de busqueda se comparten con este servicio, pero no sus datos personales."
      },
      {
        title: "Seguridad de Datos",
        content: "Todos los datos se transmiten a traves de conexion cifrada (HTTPS). Sus datos no se venden ni comparten con terceros."
      }
    ]
  }
};

export default function PrivacyPage() {
  const { lang } = useParams();
  const { t } = useLanguage();
  
  const content = PRIVACY_CONTENT[lang] || PRIVACY_CONTENT.en;

  return (
    <div className="container mx-auto px-4 py-8" data-testid="privacy-page">
      {/* Back Navigation */}
      <Link 
        to={`/${lang}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
        data-testid="privacy-back-link"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t("back")}
      </Link>

      {/* Title */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold" data-testid="privacy-title">
          {content.title}
        </h1>
      </div>

      {/* Content */}
      <div className="max-w-3xl space-y-6">
        {content.sections.map((section, index) => (
          <Card key={index} data-testid={`privacy-section-${index}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{section.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Last Updated */}
      <p className="text-sm text-muted-foreground mt-8">
        Last updated: January 2026
      </p>
    </div>
  );
}
