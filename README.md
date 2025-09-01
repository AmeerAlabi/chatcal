# ChatCal - WhatsApp Calendar Integration Bot

ChatCal is a lightweight WhatsApp bot that analyzes personal chat messages for scheduling intent and syncs events to Google Calendar with user confirmation.

## Features

- WhatsApp message integration using web.js
- Intelligent scheduling intent detection
- Google Calendar event synchronization
- Secure authentication with Google OAuth2
- Rate limiting and security measures
- SQLite database for user management

## Prerequisites

- Node.js (LTS version)
- Google Cloud Platform account with Calendar API enabled
- WhatsApp account

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure your environment variables:
   ```bash
   cp .env.example .env
   ```
4. Set up your Google Cloud Platform project:
   - Create a new project
   - Enable the Google Calendar API
   - Create OAuth 2.0 credentials
   - Add the credentials to your `.env` file

## Usage

1. Start the server:
   ```bash
   npm start
   ```
2. Scan the QR code with WhatsApp to authenticate
3. Start chatting with the bot to schedule events

## Security Features

- JWT-based authentication
- Rate limiting
- Input validation
- Secure session management
- HTTPS-only communication
- No message storage

## Development

Run in development mode with hot reloading:
```bash
npm run dev
```

## Project Structure

```
chatcal/
├── src/
│   ├── bot/whatsapp.js         # WhatsApp client integration
│   ├── ai/intentDetector.js    # Message intent analysis
│   ├── calendar/googleApi.js   # Google Calendar integration
│   ├── auth/
│   │   ├── oauth.js           # OAuth2 implementation
│   │   └── userManager.js     # User data management
│   └── server.js              # Express server setup
├── middleware/
│   └── security.js            # Security middleware
└── database/                  # SQLite database
```

## License

MIT