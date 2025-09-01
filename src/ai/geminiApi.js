const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiAPI {
    constructor(apiKey) {
        if (!apiKey) {
            throw new Error('Gemini API key is required');
        }
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    }

    async analyzeIntent(message) {
        try {
            const prompt = `Analyze the following message for scheduling intent and extract relevant details:
${message}

Provide response in JSON format with the following structure:
{
    "isScheduling": boolean,
    "confidence": number between 0 and 1,
    "summary": "brief event description",
    "detectedTime": "extracted time and date",
    "participants": ["list of mentioned participants"],
    "location": "extracted location if any"
}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            return JSON.parse(text);
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw new Error('Failed to analyze message intent');
        }
    }

    async getProductivitySuggestions(context) {
        try {
            const prompt = `Based on the following context, provide productivity suggestions and tips:
${context}

Focus on actionable advice for time management and efficient scheduling.`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw new Error('Failed to generate productivity suggestions');
        }
    }

    async enhanceEventSummary(basicSummary) {
        try {
            const prompt = `Enhance the following basic event summary with more natural language and context:
${basicSummary}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw new Error('Failed to enhance event summary');
        }
    }
}

module.exports = GeminiAPI;