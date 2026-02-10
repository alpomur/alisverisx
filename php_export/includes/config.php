<?php
/**
 * AlisverisX Configuration Loader
 * Reads settings from config.xml
 */

class Config {
    private static $instance = null;
    private $config = [];
    
    private function __construct() {
        $configFile = __DIR__ . '/../config.xml';
        if (!file_exists($configFile)) {
            throw new Exception('Config file not found');
        }
        
        $xml = simplexml_load_file($configFile);
        if ($xml === false) {
            throw new Exception('Failed to parse config.xml');
        }
        
        $this->parseConfig($xml);
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function parseConfig($xml) {
        // Site settings
        $this->config['site'] = [
            'name' => (string)$xml->site->name,
            'description' => (string)$xml->site->description,
            'baseUrl' => (string)$xml->site->baseUrl,
            'defaultLanguage' => (string)$xml->site->defaultLanguage,
            'supportedLanguages' => []
        ];
        
        foreach ($xml->site->supportedLanguages->lang as $lang) {
            $code = (string)$lang['code'];
            $this->config['site']['supportedLanguages'][$code] = (string)$lang;
        }
        
        // OpenAI settings
        $this->config['openai'] = [
            'api_key' => (string)$xml->openai->api_key,
            'model' => (string)$xml->openai->model,
            'temperature' => (float)$xml->openai->temperature,
            'max_tokens' => (int)$xml->openai->max_tokens
        ];
        
        // Analytics
        $this->config['analytics'] = [
            'enabled' => ((string)$xml->analytics->enabled === 'true'),
            'ga4_id' => (string)$xml->analytics->ga4_id
        ];
        
        // Ads
        $this->config['ads'] = [
            'enabled' => ((string)$xml->ads->enabled === 'true'),
            'adsense_id' => (string)$xml->ads->adsense_id
        ];
        
        // Limits
        $this->config['limits'] = [
            'max_tags_per_lang' => (int)$xml->limits->max_tags_per_lang,
            'max_recent_per_lang' => (int)$xml->limits->max_recent_per_lang,
            'rate_limit_requests' => (int)$xml->limits->rate_limit_requests,
            'rate_limit_window' => (int)$xml->limits->rate_limit_window
        ];
        
        // SEO
        $this->config['seo'] = [
            'title_suffix' => (string)$xml->seo->title_suffix,
            'default_image' => (string)$xml->seo->default_image
        ];
    }
    
    public function get($key, $default = null) {
        $keys = explode('.', $key);
        $value = $this->config;
        
        foreach ($keys as $k) {
            if (!isset($value[$k])) {
                return $default;
            }
            $value = $value[$k];
        }
        
        return $value;
    }
    
    public function getSupportedLanguages() {
        return array_keys($this->config['site']['supportedLanguages']);
    }
    
    public function isValidLanguage($lang) {
        return in_array($lang, $this->getSupportedLanguages());
    }
}

// Helper functions
function config($key, $default = null) {
    return Config::getInstance()->get($key, $default);
}

function baseUrl($path = '') {
    return rtrim(config('site.baseUrl'), '/') . '/' . ltrim($path, '/');
}

function sanitizeInput($text) {
    $text = strip_tags($text);
    $text = htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    return mb_substr(trim($text), 0, 500);
}

function createSlug($text) {
    $text = mb_strtolower($text);
    $replacements = [
        'ş' => 's', 'ğ' => 'g', 'ü' => 'u', 'ö' => 'o', 'ç' => 'c', 'ı' => 'i',
        'ä' => 'a', 'ß' => 'ss', 'ñ' => 'n', 'á' => 'a', 'é' => 'e', 'í' => 'i', 
        'ó' => 'o', 'ú' => 'u'
    ];
    $text = strtr($text, $replacements);
    $text = preg_replace('/[^a-z0-9\s-]/', '', $text);
    $text = preg_replace('/[\s_]+/', '-', $text);
    $text = preg_replace('/-+/', '-', $text);
    return mb_substr(trim($text, '-'), 0, 100);
}

function getClientIP() {
    if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
        return $_SERVER['HTTP_CLIENT_IP'];
    } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        return $_SERVER['HTTP_X_FORWARDED_FOR'];
    }
    return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
}

function checkRateLimit($ip) {
    $config = Config::getInstance();
    $rateDir = __DIR__ . '/../data/rate_limit';
    
    if (!is_dir($rateDir)) {
        mkdir($rateDir, 0755, true);
    }
    
    $rateFile = $rateDir . '/' . str_replace(['.', ':'], '_', $ip) . '.json';
    $now = time();
    $window = $config->get('limits.rate_limit_window', 60);
    $maxRequests = $config->get('limits.rate_limit_requests', 10);
    
    $data = ['requests' => []];
    if (file_exists($rateFile)) {
        $data = json_decode(file_get_contents($rateFile), true) ?: ['requests' => []];
    }
    
    // Clean old entries
    $data['requests'] = array_filter($data['requests'], function($t) use ($now, $window) {
        return ($now - $t) < $window;
    });
    
    if (count($data['requests']) >= $maxRequests) {
        return false;
    }
    
    $data['requests'][] = $now;
    file_put_contents($rateFile, json_encode($data));
    return true;
}
?>
