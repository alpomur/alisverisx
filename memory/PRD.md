# AlisverisX - AI Shopping Decision Assistant
## Product Requirements Document

### Original Problem Statement
Premium AI shopping decision assistant website for alisverisx.com. Features include:
- Multi-language support (TR, EN, DE, ES)
- AI-powered product comparison using OpenAI GPT-4o-mini
- Tag system with 100 tag limit per language
- Social sharing (WhatsApp, Instagram, Web Share API)
- Light/Dark theme toggle
- PWA support
- File-based storage (no database)
- Final deployment on PHP shared hosting (Natro)

### User Personas
1. **Turkish Consumer** - Primary user, looking for quick product decisions
2. **International User** - English/German/Spanish speakers needing AI shopping advice
3. **Mobile User** - Heavy WhatsApp usage, wants to share comparisons

### Core Requirements (Static)
- [x] Multi-language UI with auto-detection from browser
- [x] OpenAI GPT-4o-mini integration for comparisons
- [x] Tag system with 100 limit per language
- [x] WhatsApp, Instagram, Web Share integration
- [x] Light/Dark theme with localStorage persistence
- [x] PWA manifest and service worker
- [x] SEO-optimized pages with OG meta tags
- [x] File-based storage for pages, tags, recent searches
- [x] Rate limiting (IP-based)

### What's Been Implemented (Jan 2026)

#### React + FastAPI Development Environment
- **Backend (FastAPI)**
  - OpenAI integration via Emergent LLM Key
  - Compare API endpoint `/api/compare`
  - Language texts API `/api/lang/{lang}`
  - Tags and Recent APIs
  - File-based storage in `/app/backend/data/`
  - Rate limiting

- **Frontend (React)**
  - Theme context with localStorage
  - Language context with API integration
  - HomePage with hero form, popular tags, recent searches
  - ResultPage with comparison cards, share buttons
  - TagPage, RecentPage, AllTagsPage
  - PrivacyPage, AboutPage, ContactPage
  - Header with language dropdown, theme toggle
  - Footer with navigation links
  - PWA manifest and service worker

#### PHP Export (Ready for Natro hosting)
- `/app/php_export/` contains all PHP files
- `config.xml` for all settings
- `includes/config.php` - Configuration loader
- `includes/language.php` - Multi-language handler
- `includes/openai.php` - OpenAI integration
- `compare.php` - API endpoint
- `view.php` - Result page renderer
- `.htaccess` - URL rewriting
- `assets/styles.css` - Premium CSS
- `assets/app.js` - Theme, share, form handling
- Language files in `/lang/`

### Prioritized Backlog

#### P0 (Critical) - COMPLETED
- [x] Core comparison functionality
- [x] Multi-language support
- [x] Theme toggle
- [x] Share buttons

#### P1 (High Priority) - For Next Phase
- [ ] Add remaining PHP pages (tag.php, recent.php, tags.php)
- [ ] Create en/de/es index.php files (currently only tr)
- [ ] Add demo content for all languages
- [ ] Test PHP export on actual Natro hosting

#### P2 (Medium Priority)
- [ ] Google Analytics integration (config ready)
- [ ] AdSense integration (config ready)
- [ ] Sitemap.xml generator
- [ ] robots.txt
- [ ] Share image generation

### Next Tasks
1. User to update `config.xml` with real OpenAI API key
2. Upload `/app/php_export/` contents to Natro hosting
3. Test all features on production
4. Enable GA4 and AdSense in config when ready

### Technical Notes
- Emergent LLM Key used for development testing
- PHP export uses cURL for OpenAI API calls
- No Composer dependencies required
- All storage is file-based JSON

---
Last Updated: January 2026
