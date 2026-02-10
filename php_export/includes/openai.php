<?php
/**
 * AlisverisX OpenAI Integration
 */

class OpenAI {
    private $apiKey;
    private $model;
    private $temperature;
    private $maxTokens;
    
    public function __construct() {
        $config = Config::getInstance();
        $this->apiKey = $config->get('openai.api_key');
        $this->model = $config->get('openai.model', 'gpt-4o-mini');
        $this->temperature = $config->get('openai.temperature', 0.7);
        $this->maxTokens = $config->get('openai.max_tokens', 2000);
    }
    
    public function compare($product, $usage, $lang) {
        $langNames = [
            'tr' => 'Turkish',
            'en' => 'English',
            'de' => 'German',
            'es' => 'Spanish'
        ];
        $langName = $langNames[$lang] ?? 'English';
        
        $prompt = $this->buildPrompt($product, $usage, $langName);
        $response = $this->callAPI($prompt);
        
        return $this->parseResponse($response);
    }
    
    private function buildPrompt($product, $usage, $langName) {
        return "You are an AI shopping decision assistant.

The user provided:
Product or search term: \"{$product}\"
Usage purpose: \"{$usage}\"

Language of the answer must be: {$langName}

TASK:
1) If the user entered a specific product model, compare it with 3-5 close competitors.
   If the user entered a general term (like \"best action camera\"), suggest the most suitable 3-5 models for that usage.

2) Choose the most important comparison criteria based on the usage context.

3) For each criterion, write ONE SHORT LINE in this format:
   Criterion — Why the main product (or best option) is strong — Competitor brand & model and what it does better

4) After listing all criteria, write a short 2-sentence conclusion that helps the user decide.

5) At the end, write:
   Tags: tag1, tag2, tag3, tag4, tag5

IMPORTANT: Format your response EXACTLY like this:
COMPETITORS: Product1, Product2, Product3, Product4
COMPARISONS:
- Criterion1 — Main advantage — Competitor advantage
- Criterion2 — Main advantage — Competitor advantage
- Criterion3 — Main advantage — Competitor advantage
- Criterion4 — Main advantage — Competitor advantage
- Criterion5 — Main advantage — Competitor advantage
SUMMARY: Two sentence conclusion here.
TAGS: tag1, tag2, tag3, tag4, tag5";
    }
    
    private function callAPI($prompt) {
        $url = 'https://api.openai.com/v1/chat/completions';
        
        $data = [
            'model' => $this->model,
            'messages' => [
                [
                    'role' => 'system',
                    'content' => 'You are an AI shopping decision assistant. Be objective, clear, and helpful.'
                ],
                [
                    'role' => 'user',
                    'content' => $prompt
                ]
            ],
            'temperature' => $this->temperature,
            'max_tokens' => $this->maxTokens
        ];
        
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $this->apiKey
        ]);
        curl_setopt($ch, CURLOPT_TIMEOUT, 60);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode !== 200) {
            throw new Exception('OpenAI API error: ' . $httpCode);
        }
        
        $result = json_decode($response, true);
        return $result['choices'][0]['message']['content'] ?? '';
    }
    
    private function parseResponse($response) {
        $result = [
            'competitors' => [],
            'comparisons' => [],
            'summary' => '',
            'tags' => []
        ];
        
        $lines = explode("\n", trim($response));
        $currentSection = null;
        
        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line)) continue;
            
            if (stripos($line, 'COMPETITORS:') === 0) {
                $currentSection = 'competitors';
                $text = trim(substr($line, 12));
                $result['competitors'] = array_map('trim', explode(',', $text));
            } elseif (stripos($line, 'COMPARISONS:') === 0) {
                $currentSection = 'comparisons';
            } elseif (stripos($line, 'SUMMARY:') === 0) {
                $currentSection = 'summary';
                $result['summary'] = trim(substr($line, 8));
            } elseif (stripos($line, 'TAGS:') === 0) {
                $currentSection = 'tags';
                $text = trim(substr($line, 5));
                $result['tags'] = array_slice(array_map('trim', explode(',', $text)), 0, 8);
            } elseif ($currentSection === 'comparisons' && strpos($line, '-') === 0) {
                $parts = explode('—', substr($line, 1));
                if (count($parts) >= 2) {
                    $result['comparisons'][] = [
                        'criterion' => trim($parts[0]),
                        'main_advantage' => trim($parts[1] ?? ''),
                        'competitor_advantage' => trim($parts[2] ?? '')
                    ];
                }
            } elseif ($currentSection === 'summary' && !in_array(strtoupper(explode(':', $line)[0]), ['TAGS', 'COMPETITORS', 'COMPARISONS'])) {
                $result['summary'] .= ' ' . $line;
            }
        }
        
        $result['summary'] = trim($result['summary']);
        return $result;
    }
}
?>
