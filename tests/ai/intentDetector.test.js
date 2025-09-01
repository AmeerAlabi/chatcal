const { expect } = require('chai');
const sinon = require('sinon');
const { detectSchedulingIntent, initializeGemini } = require('../../src/ai/intentDetector');
const GeminiAPI = require('../../src/ai/geminiApi');

describe('Intent Detection System', () => {
    describe('Keyword-based Detection', () => {
        it('should detect scheduling intent from time and action keywords', async () => {
            const result = await detectSchedulingIntent('Let\'s have a meeting tomorrow at 3pm');
            expect(result.isScheduling).to.be.true;
            expect(result.confidence).to.be.above(0.3);
            expect(result.matches.time).to.include.members(['tomorrow', '3pm']);
        });

        it('should detect scheduling intent from complex time patterns', async () => {
            const result = await detectSchedulingIntent('Schedule team sync on 25th December at 14:30');
            expect(result.isScheduling).to.be.true;
            expect(result.detectedTime).to.include('14:30');
        });

        it('should not detect scheduling intent in regular messages', async () => {
            const result = await detectSchedulingIntent('Just wanted to say hello!');
            expect(result.isScheduling).to.be.false;
            expect(result.confidence).to.be.below(0.5);
        });
    });

    describe('Gemini API Integration', () => {
        let geminiStub;

        beforeEach(() => {
            // Mock Gemini API responses
            geminiStub = sinon.createStubInstance(GeminiAPI, {
                analyzeIntent: sinon.stub().resolves({
                    isScheduling: true,
                    confidence: 0.95,
                    summary: 'Team meeting with marketing',
                    detectedTime: 'tomorrow at 2pm',
                    participants: ['marketing team'],
                    location: 'conference room'
                })
            });
        });

        afterEach(() => {
            sinon.restore();
        });

        it('should use Gemini API for enhanced intent detection', async () => {
            initializeGemini('test-api-key');
            const result = await detectSchedulingIntent('Can we sync with the marketing team tomorrow at 2pm in the conference room?');
            
            expect(result.isScheduling).to.be.true;
            expect(result.confidence).to.be.above(0.9);
            expect(result.participants).to.include('marketing team');
            expect(result.location).to.equal('conference room');
        });

        it('should fallback to keyword detection if Gemini API fails', async () => {
            geminiStub.analyzeIntent.rejects(new Error('API Error'));
            
            const result = await detectSchedulingIntent('Schedule meeting tomorrow at 2pm');
            expect(result.isScheduling).to.be.true;
            expect(result.matches.time).to.include.members(['tomorrow', '2pm']);
        });
    });
});