// OpenAI API Configuration
const API_CONFIG = {
    baseURL: 'https://api.openai.com/v1',
    model: 'gpt-3.5-turbo',
    maxTokens: 500,
    temperature: 0.7
};

// You'll need to get your API key from https://platform.openai.com/
// For demo purposes, we'll use a placeholder
let apiKey = 'your-api-key-here';

// Function to set API key
function setApiKey(key) {
    apiKey = key;
    localStorage.setItem('openai_api_key', key);
}

// Function to get API key
function getApiKey() {
    if (!apiKey) {
        apiKey = localStorage.getItem('openai_api_key') || 'your-api-key-here';
    }
    return apiKey;
}

// Function to make API calls
async function callOpenAI(messages) {
    const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(API_CONFIG.baseURL + '/chat/completions')}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getApiKey()}`
        },
        body: JSON.stringify({
            model: API_CONFIG.model,
            messages: messages,
            max_tokens: API_CONFIG.maxTokens,
            temperature: API_CONFIG.temperature
        })
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

