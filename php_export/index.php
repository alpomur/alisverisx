<?php
/**
 * AlisverisX - Language Redirect
 * Redirects users to their preferred language
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/language.php';

// Detect language and redirect
Language::init();
$lang = Language::getCurrentLang();

header('Location: /' . $lang . '/');
exit;
?>
