<?php
/**
 * AlisverisX - Tag Page
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/language.php';

$lang = $_GET['lang'] ?? 'tr';
$tagSlug = $_GET['tag'] ?? '';

$config = Config::getInstance();
if (!$config->isValidLanguage($lang)) {
    $lang = $config->get('site.defaultLanguage', 'tr');
}

Language::init($lang);

// Load tag data
$tagFile = __DIR__ . '/tags/' . $lang . '/' . $tagSlug . '.json';
$tagData = null;
$pages = [];

if (file_exists($tagFile)) {
    $tagData = json_decode(file_get_contents($tagFile), true);
    
    foreach ($tagData['pages'] ?? [] as $pageSlug) {
        $pageFile = __DIR__ . '/pages/' . $lang . '/' . $pageSlug . '.json';
        if (file_exists($pageFile)) {
            $pages[] = json_decode(file_get_contents($pageFile), true);
        }
    }
}

if (!$tagData) {
    header('Location: /' . $lang . '/');
    exit;
}
?>
<!DOCTYPE html>
<html lang="<?php echo $lang; ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#2563EB">
    <meta name="description" content="<?php echo htmlspecialchars($tagData['name']); ?> - AlisverisX">
    <link rel="canonical" href="https://www.alisverisx.com/<?php echo $lang; ?>/tag/<?php echo $tagSlug; ?>/">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
    <title><?php echo htmlspecialchars($tagData['name']); ?> | AlisverisX</title>
    <link rel="stylesheet" href="/assets/styles.css">
</head>
<body class="light">
    <header class="header">
        <div class="container header-inner">
            <a href="/<?php echo $lang; ?>/" class="logo">
                <div class="logo-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg></div>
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
        <a href="/<?php echo $lang; ?>/" class="back-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7M19 12H5"/></svg>
            <?php echo htmlspecialchars(t('back')); ?>
        </a>
        
        <div class="result-header">
            <div class="section-title-group mb-4">
                <div class="logo-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg></div>
            </div>
            <h1 class="result-title"><?php echo htmlspecialchars($tagData['name']); ?></h1>
            <p class="result-subtitle"><?php echo count($pages); ?> <?php echo htmlspecialchars(t('recent_searches')); ?></p>
        </div>
        
        <?php if (!empty($pages)): ?>
        <div class="cards-grid">
            <?php foreach ($pages as $page): ?>
            <a href="/<?php echo $lang; ?>/<?php echo htmlspecialchars($page['slug']); ?>/" class="card card-hover">
                <h3 class="card-title"><?php echo htmlspecialchars($page['product']); ?></h3>
                <p class="card-desc"><?php echo htmlspecialchars($page['usage']); ?></p>
            </a>
            <?php endforeach; ?>
        </div>
        <?php else: ?>
        <p class="text-center text-muted py-8"><?php echo htmlspecialchars(t('no_results')); ?></p>
        <?php endif; ?>
    </main>
    
    <footer class="footer">
        <div class="container">
            <div class="footer-bottom">
                <p>&copy; <?php echo date('Y'); ?> alisverisx.com</p>
                <p>Powered by AI</p>
            </div>
        </div>
    </footer>
    
    <script src="/assets/app.js"></script>
</body>
</html>
