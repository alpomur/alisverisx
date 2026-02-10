<?php
/**
 * AlisverisX - View Page (Result Page)
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/language.php';

// Get parameters from URL
$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);
$segments = array_filter(explode('/', trim($path, '/')));

$lang = $segments[0] ?? 'tr';
$slug = $segments[1] ?? '';

// Validate language
$config = Config::getInstance();
if (!$config->isValidLanguage($lang)) {
    $lang = $config->get('site.defaultLanguage', 'tr');
}

Language::init($lang);
$baseUrl = config('site.baseUrl');

// Load page data
$pageFile = __DIR__ . '/pages/' . $lang . '/' . $slug . '.json';
$pageData = null;

if (file_exists($pageFile)) {
    $pageData = json_decode(file_get_contents($pageFile), true);
}

if (!$pageData) {
    // 404
    http_response_code(404);
    include __DIR__ . '/' . $lang . '/index.php';
    exit;
}

// Analytics code
$analyticsCode = '';
if (config('analytics.enabled')) {
    $gaId = config('analytics.ga4_id');
    $analyticsCode = "<script async src=\"https://www.googletagmanager.com/gtag/js?id={$gaId}\"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','{$gaId}');</script>";
}
?>
<!DOCTYPE html>
<html lang="<?php echo $lang; ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#2563EB">
    <meta name="description" content="<?php echo htmlspecialchars(mb_substr($pageData['summary'], 0, 160)); ?>">
    
    <!-- Open Graph -->
    <meta property="og:type" content="article">
    <meta property="og:url" content="<?php echo htmlspecialchars($pageData['share_url']); ?>">
    <meta property="og:title" content="<?php echo htmlspecialchars($pageData['title']); ?>">
    <meta property="og:description" content="<?php echo htmlspecialchars($pageData['summary']); ?>">
    <meta property="og:image" content="<?php echo $baseUrl; ?>/assets/share-image.jpg">
    <meta property="og:site_name" content="AlisverisX">
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?php echo htmlspecialchars($pageData['title']); ?>">
    <meta name="twitter:description" content="<?php echo htmlspecialchars($pageData['summary']); ?>">
    
    <!-- Canonical -->
    <link rel="canonical" href="<?php echo htmlspecialchars($pageData['share_url']); ?>">
    
    <!-- PWA -->
    <link rel="manifest" href="<?php echo $baseUrl; ?>/manifest.json">
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
    
    <title><?php echo htmlspecialchars($pageData['title']); ?> | AlisverisX</title>
    <link rel="stylesheet" href="<?php echo $baseUrl; ?>/assets/styles.css">
    
    <?php echo $analyticsCode; ?>
</head>
<body class="light">
    <!-- Header -->
    <header class="header">
        <div class="container header-inner">
            <a href="/<?php echo $lang; ?>/" class="logo">
                <div class="logo-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                </div>
                <span class="logo-text">alisverisx</span>
            </a>
            
            <div class="header-actions">
                <button class="btn btn-ghost btn-icon" id="themeToggle">
                    <svg class="sun-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                    <svg class="moon-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
                </button>
            </div>
        </div>
    </header>
    
    <main class="container py-8">
        <!-- Back Link -->
        <a href="/<?php echo $lang; ?>/" class="back-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7M19 12H5"/></svg>
            <?php echo htmlspecialchars(t('back')); ?>
        </a>
        
        <!-- Page Title -->
        <div class="result-header">
            <h1 class="result-title"><?php echo htmlspecialchars($pageData['product']); ?></h1>
            <p class="result-subtitle"><?php echo htmlspecialchars($pageData['usage']); ?></p>
        </div>
        
        <?php if (!empty($pageData['competitors'])): ?>
        <!-- Competitors -->
        <section class="mb-8">
            <div class="section-header mb-4">
                <div class="section-title-group">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                    <h2><?php echo htmlspecialchars(t('competitors_title')); ?></h2>
                </div>
            </div>
            
            <div class="competitors-grid">
                <?php foreach ($pageData['competitors'] as $competitor): ?>
                <div class="card competitor-card">
                    <p><?php echo htmlspecialchars($competitor); ?></p>
                </div>
                <?php endforeach; ?>
            </div>
        </section>
        <?php endif; ?>
        
        <?php if (!empty($pageData['comparisons'])): ?>
        <!-- Comparisons -->
        <section class="mb-8">
            <div class="section-header mb-4">
                <div class="section-title-group">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10"/></svg>
                    <h2><?php echo htmlspecialchars(t('comparison_title')); ?></h2>
                </div>
            </div>
            
            <div class="comparison-list">
                <?php foreach ($pageData['comparisons'] as $comparison): ?>
                <div class="card comparison-card">
                    <div class="comparison-content">
                        <span class="comparison-criterion"><?php echo htmlspecialchars($comparison['criterion']); ?></span>
                        <div class="comparison-details">
                            <?php if (!empty($comparison['main_advantage'])): ?>
                            <div class="comparison-item">
                                <span class="comparison-dot green"></span>
                                <span><?php echo htmlspecialchars($comparison['main_advantage']); ?></span>
                            </div>
                            <?php endif; ?>
                            <?php if (!empty($comparison['competitor_advantage'])): ?>
                            <div class="comparison-item">
                                <span class="comparison-dot amber"></span>
                                <span class="text-muted"><?php echo htmlspecialchars($comparison['competitor_advantage']); ?></span>
                            </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
                <?php endforeach; ?>
            </div>
        </section>
        <?php endif; ?>
        
        <?php if (!empty($pageData['summary'])): ?>
        <!-- Summary -->
        <section class="mb-8">
            <div class="card summary-card">
                <div class="summary-header">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
                    <h3><?php echo htmlspecialchars(t('summary_title')); ?></h3>
                </div>
                <p class="summary-text"><?php echo htmlspecialchars($pageData['summary']); ?></p>
            </div>
        </section>
        <?php endif; ?>
        
        <!-- Share Buttons -->
        <section class="mb-8">
            <div class="share-buttons">
                <button class="share-btn share-btn-whatsapp" data-share="whatsapp" data-text="<?php echo htmlspecialchars($pageData['share_text']); ?>">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                    <?php echo htmlspecialchars(t('share_whatsapp')); ?>
                </button>
                
                <button class="share-btn share-btn-copy" data-share="copy" data-text="<?php echo htmlspecialchars($pageData['share_text']); ?>">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                    <?php echo htmlspecialchars(t('copy_instagram')); ?>
                </button>
                
                <button class="share-btn share-btn-native" data-share="native" data-title="<?php echo htmlspecialchars($pageData['title']); ?>" data-text="<?php echo htmlspecialchars($pageData['summary']); ?>" data-url="<?php echo htmlspecialchars($pageData['share_url']); ?>">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
                    <?php echo htmlspecialchars(t('share_native')); ?>
                </button>
            </div>
        </section>
        
        <?php if (!empty($pageData['tags'])): ?>
        <!-- Tags -->
        <section>
            <div class="section-header mb-4">
                <div class="section-title-group">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>
                    <h2><?php echo htmlspecialchars(t('tags')); ?></h2>
                </div>
            </div>
            
            <div class="tags-list">
                <?php foreach ($pageData['tags'] as $tag): 
                    $tagSlug = preg_replace('/[^a-z0-9-]/', '', str_replace(' ', '-', mb_strtolower($tag)));
                ?>
                <a href="/<?php echo $lang; ?>/tag/<?php echo $tagSlug; ?>/" class="tag"><?php echo htmlspecialchars($tag); ?></a>
                <?php endforeach; ?>
            </div>
        </section>
        <?php endif; ?>
    </main>
    
    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <div class="footer-bottom">
                <p>&copy; <?php echo date('Y'); ?> alisverisx.com</p>
                <p>Powered by AI</p>
            </div>
        </div>
    </footer>
    
    <script src="<?php echo $baseUrl; ?>/assets/app.js"></script>
</body>
</html>
