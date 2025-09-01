const { expect } = require('chai');
const sinon = require('sinon');
const GeminiAPI = require('../../src/ai/geminiApi');
const { GoogleGenerativeAI } = require('@google/generative-ai');

describe('GeminiAPI', () => {
    let geminiApi;
    let generateContentStub;

    beforeEach(() => {
        // Mock the GoogleGenerativeAI response
        generateContentStub = sinon.stub().resolves({
            response: {
                text: () => JSON.stringify({
                    isScheduling: true,
                    confidence: 0.95,
                    summary: 'Team meeting',
                    detectedTime: 'tomorrow at 3pm',
                    participants: ['team'],
                    location: 'office'
                })
            }
        });

        sinon.stub(GoogleGenerativeAI.prototype, 'getGenerativeModel').returns({
            generateContent: generateContentStub
        });

        geminiApi = new GeminiAPI('test-api-key');
    });

    afterEach(() => {
        sinon.restore();
    });

    describe('constructor', () => {
        it('should throw error if API key is not provided', () => {
            expect(() => new GeminiAPI()).to.throw('Gemini API key is required');
        });

        it('should initialize with valid API key', () => {
            expect(() => new GeminiAPI('test-api-key')).to.not.throw();
        });
    });

    describe('analyzeIntent', () => {
        it('should analyze message intent successfully', async () => {
            const result = await geminiApi.analyzeIntent('Schedule team meeting tomorrow at 3pm');
            
            expect(result).to.have.property('isScheduling', true);
            expect(result).to.have.property('confidence');
            expect(result).to.have.property('summary');
            expect(result).to.have.property('detectedTime');
            expect(result).to.have.property('participants');
            expect(result).to.have.property('location');
        });

        it('should handle API errors gracefully', async () => {
            generateContentStub.rejects(new Error('API Error'));
            
            await expect(geminiApi.analyzeIntent('test message'))
                .to.be.rejectedWith('Failed to analyze message intent');
        });
    });

    describe('getProductivitySuggestions', () => {
        beforeEach(() => {
            generateContentStub.resolves({
                response: {
                    text: () => 'Use time-blocking technique for better productivity'
                }
            });
        });

        it('should return productivity suggestions', async () => {
            const result = await geminiApi.getProductivitySuggestions('Need to manage multiple meetings');
            expect(result).to.be.a('string');
            expect(result).to.include('time-blocking');
        });

        it('should handle API errors', async () => {
            generateContentStub.rejects(new Error('API Error'));
            
            await expect(geminiApi.getProductivitySuggestions('test context'))
                .to.be.rejectedWith('Failed to generate productivity suggestions');
        });
    });

    describe('enhanceEventSummary', () => {
        beforeEach(() => {
            generateContentStub.resolves({
                response: {
                    text: () => 'Enhanced team sync meeting with project updates'
                }
            });
        });

        it('should enhance event summary', async () => {
            const result = await geminiApi.enhanceEventSummary('team sync');
            expect(result).to.be.a('string');
            expect(result).to.include('team sync');
        });

        it('should handle API errors', async () => {
            generateContentStub.rejects(new Error('API Error'));
            
            await expect(geminiApi.enhanceEventSummary('test summary'))
                .to.be.rejectedWith('Failed to enhance event summary');
        });
    });
});