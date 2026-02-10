<?php
/**
 * AlisverisX - English Homepage
 */

require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/language.php';

Language::init('en');
$lang = 'en';

// Load popular tags
$tagsDir = __DIR__ . '/../tags/' . $lang;
$popularTags = [];
if (is_dir($tagsDir)) {
    $tagFiles = glob($tagsDir . '/*.json');
    foreach (array_slice($tagFiles, 0, 12) as $file) {
        $data = json_decode(file_get_contents($file), true);
        if ($data) {
            $popularTags[] = [
                'name' => $data['name'],
                'slug' => $data['slug'],
                'count' => count($data['pages'] ?? [])
            ];
        }
    }
    usort($popularTags, function($a, $b) { return $b['count'] - $a['count']; });
}

// Load recent
$recentFile = __DIR__ . '/../data/' . $lang . '/recent.json';
$recentPages = [];
if (file_exists($recentFile)) {
    $recent = json_decode(file_get_contents($recentFile), true) ?: [];
    foreach (array_slice($recent, 0, 6) as $slug) {
        $pageFile = __DIR__ . '/../pages/' . $lang . '/' . $slug . '.json';
        if (file_exists($pageFile)) {
            $recentPages[] = json_decode(file_get_contents($pageFile), true);
        }
    }
}

// Analytics code
$analyticsCode = '';
if (config('analytics.enabled')) {
    $gaId = config('analytics.ga4_id');
    $analyticsCode = "<script async src=\"https://www.googletagmanager.com/gtag/js?id={$gaId}\"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','{$gaId}');</script>";
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#2563EB">
    <meta name="description" content="<?php echo htmlspecialchars(t('site_description')); ?>">
    
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://www.alisverisx.com/en/">
    <meta property="og:title" content="<?php echo htmlspecialchars(t('site_title')); ?>">
    <meta property="og:description" content="<?php echo htmlspecialchars(t('site_description')); ?>">
    
    <link rel="canonical" href="https://www.alisverisx.com/en/">
    <link rel="alternate" hreflang="tr" href="https://www.alisverisx.com/tr/">
    <link rel="alternate" hreflang="en" href="https://www.alisverisx.com/en/">
    <link rel="alternate" hreflang="de" href="https://www.alisverisx.com/de/">
    <link rel="alternate" hreflang="es" href="https://www.alisverisx.com/es/">
    
    <link rel="manifest" href="/manifest.json">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
    
    <title><?php echo htmlspecialchars(t('site_title')); ?> | AlisverisX</title>
    <link rel="stylesheet" href="/assets/styles.css">
    <?php echo $analyticsCode; ?>
</head>
<body class="light">
    <header class="header">
        <div class="container header-inner">
            <a href="/<?php echo $lang; ?>/" class="logo">
                <div class="logo-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                </div>
                <span class="logo-text">alisverisx</span>
            </a>
            <div class="header-actions">
                <div class="dropdown">
                    <button class="btn btn-ghost btn-icon" id="langBtn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                    </button>
                    <div class="dropdown-menu" id="langMenu">
                        <a href="/tr/" class="dropdown-item">TR Turkce</a>
                        <a href="/en/" class="dropdown-item active">EN English</a>
                        <a href="/de/" class="dropdown-item">DE Deutsch</a>
                        <a href="/es/" class="dropdown-item">ES Espanol</a>
                    </div>
                </div>
                <button class="btn btn-ghost btn-icon" id="themeToggle">
                    <svg class="sun-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                    <svg class="moon-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
                </button>
            </div>
        </div>
    </header>
    
    <section class="hero">
        <div class="container">
            <div class="hero-content">
                <div class="hero-badge">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                    <span>AI-Powered Decisions</span>
                </div>
                <h1 class="hero-title"><?php echo htmlspecialchars(t('site_title')); ?></h1>
                <p class="hero-subtitle"><?php echo htmlspecialchars(t('site_description')); ?></p>
                
                <form id="compareForm" class="search-form">
                    <div class="form-card">
                        <div class="input-group">
                            <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                            <input type="text" id="productInput" name="product" placeholder="<?php echo htmlspecialchars(t('search_placeholder_product')); ?>" required>
                        </div>
                        <div class="input-group">
                            <input type="text" id="usageInput" name="usage" placeholder="<?php echo htmlspecialchars(t('search_placeholder_usage')); ?>" required>
                        </div>
                        <button type="submit" class="btn btn-primary btn-lg" id="compareBtn">
                            <span class="btn-text"><?php echo htmlspecialchars(t('compare_button')); ?></span>
                            <span class="btn-loading" style="display:none;">
                                <svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                                <?php echo htmlspecialchars(t('loading')); ?>
                            </span>
                            <svg class="btn-arrow" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </section>
    
    <?php if (!empty($popularTags)): ?>
    <section class="section section-muted">
        <div class="container">
            <div class="section-header">
                <div class="section-title-group">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m22 2-7 20-4-9-9-4Z"/></svg>
                    <h2><?php echo htmlspecialchars(t('popular_tags')); ?></h2>
                </div>
            </div>
            <div class="tags-list">
                <?php foreach ($popularTags as $tag): ?>
                <a href="/<?php echo $lang; ?>/tag/<?php echo htmlspecialchars($tag['slug']); ?>/" class="tag">
                    <?php echo htmlspecialchars($tag['name']); ?>
                    <span class="tag-count">(<?php echo $tag['count']; ?>)</span>
                </a>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php endif; ?>
    
    <footer class="footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a href="/<?php echo $lang; ?>/" class="logo">
                        <div class="logo-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                        </div>
                        <span>alisverisx</span>
                    </a>
                    <p class="footer-desc"><?php echo htmlspecialchars(t('site_description')); ?></p>
                </div>
                <div class="footer-links">
                    <h4><?php echo htmlspecialchars(t('tags')); ?></h4>
                    <ul>
                        <li><a href="/<?php echo $lang; ?>/tags/"><?php echo htmlspecialchars(t('popular_tags')); ?></a></li>
                        <li><a href="/<?php echo $lang; ?>/recent/"><?php echo htmlspecialchars(t('recent_searches')); ?></a></li>
                    </ul>
                </div>
                <div class="footer-links">
                    <h4>Legal</h4>
                    <ul>
                        <li><a href="/<?php echo $lang; ?>/privacy/"><?php echo htmlspecialchars(t('footer_privacy')); ?></a></li>
                        <li><a href="/<?php echo $lang; ?>/about/"><?php echo htmlspecialchars(t('footer_about')); ?></a></li>
                        <li><a href="/<?php echo $lang; ?>/contact/"><?php echo htmlspecialchars(t('footer_contact')); ?></a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; <?php echo date('Y'); ?> alisverisx.com. All rights reserved.</p>
                <p>Powered by AI</p>
            </div>
        </div>
    </footer>
    
    <script src="/assets/app.js"></script>
    <script>if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js'); }</script>
</body>
</html>
