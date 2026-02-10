<?php
/**
 * AlisverisX Language Handler
 */

class Language {
    private static $texts = [];
    private static $currentLang = 'tr';
    
    public static function init($lang = null) {
        $config = Config::getInstance();
        
        if ($lang && $config->isValidLanguage($lang)) {
            self::$currentLang = $lang;
        } else {
            self::$currentLang = self::detectLanguage();
        }
        
        self::loadTexts();
    }
    
    private static function detectLanguage() {
        $config = Config::getInstance();
        $supported = $config->getSupportedLanguages();
        $default = $config->get('site.defaultLanguage', 'tr');
        
        if (isset($_SERVER['HTTP_ACCEPT_LANGUAGE'])) {
            $browserLang = substr($_SERVER['HTTP_ACCEPT_LANGUAGE'], 0, 2);
            if (in_array($browserLang, $supported)) {
                return $browserLang;
            }
        }
        
        return $default;
    }
    
    private static function loadTexts() {
        $langFile = __DIR__ . '/../lang/' . self::$currentLang . '.json';
        
        if (file_exists($langFile)) {
            self::$texts = json_decode(file_get_contents($langFile), true) ?: [];
        } else {
            // Try to generate using OpenAI or fallback to English
            $enFile = __DIR__ . '/../lang/en.json';
            if (file_exists($enFile)) {
                self::$texts = json_decode(file_get_contents($enFile), true) ?: [];
            }
        }
    }
    
    public static function get($key, $default = null) {
        return self::$texts[$key] ?? $default ?? $key;
    }
    
    public static function getCurrentLang() {
        return self::$currentLang;
    }
    
    public static function getLanguageName($code = null) {
        $code = $code ?? self::$currentLang;
        $names = [
            'tr' => 'Turkce',
            'en' => 'English',
            'de' => 'Deutsch',
            'es' => 'Espanol'
        ];
        return $names[$code] ?? $code;
    }
}

// Helper function
function t($key, $default = null) {
    return Language::get($key, $default);
}

function currentLang() {
    return Language::getCurrentLang();
}
?>
