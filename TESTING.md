# ChatCal Testing Guide

This guide will help you test ChatCal during local development. Follow these steps to ensure all components work correctly.

## Prerequisites

1. Node.js (LTS version)
2. npm package manager
3. Google Cloud Platform account
4. Google Calendar API enabled
5. WhatsApp account for testing
6. Gemini API key

## Setup for Testing

1. Clone and install dependencies:
   ```bash
   git clone <repository-url>
   cd chatcal
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set:
   - Google OAuth2 credentials
   - JWT secret
   - Gemini API key
   - Other configuration values

3. Start the development server:
   ```bash
   npm run dev
   ```

## Running Automated Tests

1. Run the full test suite:
   ```bash
   npm test
   ```

2. Run specific test categories:
   ```bash
   # Test AI components
   npm test tests/ai

   # Test individual files
   npm test tests/ai/geminiApi.test.js
   npm test tests/ai/intentDetector.test.js
   ```

## Manual Testing Procedures

### 1. Authentication Testing

1. Access the login endpoint: `http://localhost:3000/auth/google`
2. Verify Google OAuth flow:
   - Check successful login redirect
   - Verify JWT token generation
   - Test token validation

### 2. WhatsApp Integration Testing

1. Start the WhatsApp client:
   - Check QR code generation
   - Scan with test WhatsApp account
   - Verify connection status

2. Test message handling:
   - Send test messages with different scheduling intents
   - Verify message reception
   - Check intent detection responses

### 3. Calendar Integration Testing

1. Test event creation:
   - Send a message like "Schedule a meeting tomorrow at 2pm"
   - Verify event detection
   - Check Google Calendar for the created event

2. Test event management:
   - Modify existing events
   - Delete test events
   - Verify calendar sync

### 4. AI Component Testing

1. Test intent detection:
   - Send various message formats
   - Verify correct intent classification
   - Check handling of ambiguous requests

2. Test Gemini API integration:
   - Verify API key functionality
   - Test response processing
   - Check error handling

## Common Issues and Solutions

1. OAuth Configuration:
   - Ensure redirect URIs match in Google Console and .env
   - Verify credentials are correctly set

2. WhatsApp Connection:
   - Clear browser data if QR code doesn't load
   - Check for valid session

3. Calendar API:
   - Verify API is enabled in Google Console
   - Check scope permissions

## Security Testing

1. Rate limiting:
   - Test rapid request sequences
   - Verify limit enforcement

2. Authentication:
   - Test expired tokens
   - Verify secure session handling

## Performance Testing

1. Load testing:
   - Test multiple concurrent users
   - Monitor response times
   - Check resource usage

2. Memory usage:
   - Monitor during extended operation
   - Check for memory leaks

## Cleanup

After testing:
1. Remove test events from calendar
2. Clear test user data
3. Reset environment if needed

## Getting Help

If you encounter issues:
1. Check the error logs
2. Review configuration
3. Consult the main README
4. Open an issue if needed