const GeminiAPI = require('./geminiApi');

let geminiApi = null;

const scheduleKeywords = {
    time: ['tomorrow', 'today', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'at', 'pm', 'am'],
    action: ['meeting', 'appointment', 'call', 'lunch', 'dinner', 'coffee', 'session', 'interview'],
    intent: ['schedule', 'book', 'plan', 'arrange', 'meet', 'sync', 'set up']
};

function initializeGemini(apiKey) {
    try {
        geminiApi = new GeminiAPI(apiKey);
    } catch (error) {
        console.warn('Failed to initialize Gemini API:', error);
    }
}

async function detectSchedulingIntent(message) {
    const msg = message.toLowerCase();
    let score = 0;
    let matches = {
        time: [],
        action: [],
        intent: []
    };

    // Check for keyword matches
    Object.entries(scheduleKeywords).forEach(([category, keywords]) => {
        keywords.forEach(keyword => {
            if (msg.includes(keyword)) {
                score += 1;
                matches[category].push(keyword);
            }
        });
    });

    // Time pattern detection
    const timePatterns = [
        /\d{1,2}[:.]\d{2}\s*(?:am|pm)?/i,  // 3:30pm, 15:00
        /\d{1,2}\s*(?:am|pm)/i,             // 3pm, 11am
        /(?:this|next)\s+\w+/i,              // this friday, next week
        /\d{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)/i  // 25th December, 3rd of March
    ];

    timePatterns.forEach(pattern => {
        if (pattern.test(msg)) {
            score += 2;
            matches.time.push(msg.match(pattern)[0]);
        }
    });

    // Extract potential event description
    let summary = '';
    if (score >= 3) {
        const words = msg.split(' ');
        const actionIndex = words.findIndex(word => 
            scheduleKeywords.action.some(action => word.includes(action)));
        if (actionIndex !== -1) {
            summary = words.slice(Math.max(0, actionIndex - 1), 
                Math.min(words.length, actionIndex + 4)).join(' ');
        }
    }

    // Try Gemini API first if available
    if (geminiApi) {
        try {
            const geminiResult = await geminiApi.analyzeIntent(message);
            if (geminiResult.confidence > 0.7) {
                return {
                    ...geminiResult,
                    matches  // Include keyword matches for compatibility
                };
            }
        } catch (error) {
            console.warn('Gemini analysis failed, falling back to keyword detection:', error);
        }
    }

    // Fallback to keyword-based detection
    return {
        isScheduling: score >= 3,
        confidence: Math.min(score / 8, 1),  // Normalize confidence score
        matches,
        summary,
        detectedTime: matches.time.join(', ')
    };
}

module.exports = {
    detectSchedulingIntent,
    initializeGemini
};