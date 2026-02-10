<?php
/**
 * AlisverisX - Compare Handler
 * Processes comparison requests
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/language.php';
require_once __DIR__ . '/includes/openai.php';

header('Content-Type: application/json');

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Rate limit check
$ip = getClientIP();
if (!checkRateLimit($ip)) {
    http_response_code(429);
    echo json_encode(['error' => 'Rate limit exceeded']);
    exit;
}

// Get input
$input = json_decode(file_get_contents('php://input'), true);
$product = sanitizeInput($input['product'] ?? '');
$usage = sanitizeInput($input['usage'] ?? '');
$lang = $input['lang'] ?? 'tr';

// Validate
$config = Config::getInstance();
if (!$config->isValidLanguage($lang)) {
    $lang = $config->get('site.defaultLanguage', 'tr');
}

if (empty($product) || empty($usage)) {
    http_response_code(400);
    echo json_encode(['error' => 'Product and usage are required']);
    exit;
}

try {
    // Generate comparison
    $openai = new OpenAI();
    $result = $openai->compare($product, $usage, $lang);
    
    // Create slug
    $slug = createSlug($product . '-' . $usage);
    $id = uniqid();
    $createdAt = date('c');
    $title = $product . ' — ' . $usage;
    
    // Create share text
    $baseUrl = config('site.baseUrl');
    $shareUrl = $baseUrl . '/' . $lang . '/' . $slug;
    $shareText = $title . "\n\n" . $result['summary'] . "\n\nDetaylar: " . $shareUrl;
    
    // Build response
    $pageData = [
        'id' => $id,
        'slug' => $slug,
        'product' => $product,
        'usage' => $usage,
        'lang' => $lang,
        'title' => $title,
        'competitors' => $result['competitors'],
        'comparisons' => $result['comparisons'],
        'summary' => $result['summary'],
        'tags' => $result['tags'],
        'created_at' => $createdAt,
        'share_text' => $shareText,
        'share_url' => $shareUrl
    ];
    
    // Save page
    $pagesDir = __DIR__ . '/pages/' . $lang;
    if (!is_dir($pagesDir)) mkdir($pagesDir, 0755, true);
    file_put_contents($pagesDir . '/' . $slug . '.json', json_encode($pageData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    
    // Save tags
    saveTags($lang, $result['tags'], $slug);
    
    // Add to recent
    addToRecent($lang, $slug);
    
    echo json_encode($pageData);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'An error occurred: ' . $e->getMessage()]);
}

function saveTags($lang, $tags, $pageSlug) {
    $config = Config::getInstance();
    $tagsDir = __DIR__ . '/tags/' . $lang;
    if (!is_dir($tagsDir)) mkdir($tagsDir, 0755, true);
    
    $maxTags = $config->get('limits.max_tags_per_lang', 100);
    
    foreach ($tags as $tag) {
        $tagSlug = createSlug($tag);
        if (empty($tagSlug)) continue;
        
        $tagFile = $tagsDir . '/' . $tagSlug . '.json';
        
        if (file_exists($tagFile)) {
            $tagData = json_decode(file_get_contents($tagFile), true);
            if (!in_array($pageSlug, $tagData['pages'])) {
                $tagData['pages'][] = $pageSlug;
            }
            $tagData['updated_at'] = date('c');
        } else {
            // Check limit
            $existingTags = glob($tagsDir . '/*.json');
            if (count($existingTags) >= $maxTags) {
                // Delete oldest
                usort($existingTags, function($a, $b) {
                    return filemtime($a) - filemtime($b);
                });
                unlink($existingTags[0]);
            }
            
            $tagData = [
                'name' => $tag,
                'slug' => $tagSlug,
                'pages' => [$pageSlug],
                'created_at' => date('c'),
                'updated_at' => date('c')
            ];
        }
        
        file_put_contents($tagFile, json_encode($tagData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    }
}

function addToRecent($lang, $pageSlug) {
    $config = Config::getInstance();
    $dataDir = __DIR__ . '/data/' . $lang;
    if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);
    
    $recentFile = $dataDir . '/recent.json';
    $maxRecent = $config->get('limits.max_recent_per_lang', 100);
    
    $recent = [];
    if (file_exists($recentFile)) {
        $recent = json_decode(file_get_contents($recentFile), true) ?: [];
    }
    
    // Remove if exists and add to front
    $recent = array_values(array_filter($recent, function($r) use ($pageSlug) {
        return $r !== $pageSlug;
    }));
    array_unshift($recent, $pageSlug);
    $recent = array_slice($recent, 0, $maxRecent);
    
    file_put_contents($recentFile, json_encode($recent, JSON_UNESCAPED_UNICODE));
}
?>
