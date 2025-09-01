const { google } = require('googleapis');
const calendar = google.calendar('v3');

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

class GoogleCalendarAPI {
    constructor(credentials) {
        this.auth = new google.auth.OAuth2(
            credentials.client_id,
            credentials.client_secret,
            credentials.redirect_uri
        );
    }

    setCredentials(tokens) {
        this.auth.setCredentials(tokens);
    }

    async createEvent(eventDetails) {
        try {
            const event = {
                summary: eventDetails.summary,
                description: eventDetails.description,
                start: {
                    dateTime: eventDetails.startTime,
                    timeZone: eventDetails.timeZone || 'UTC'
                },
                end: {
                    dateTime: eventDetails.endTime,
                    timeZone: eventDetails.timeZone || 'UTC'
                },
                attendees: eventDetails.attendees || [],
                reminders: {
                    useDefault: true
                }
            };

            const response = await calendar.events.insert({
                auth: this.auth,
                calendarId: 'primary',
                resource: event
            });

            return {
                success: true,
                eventId: response.data.id,
                htmlLink: response.data.htmlLink
            };
        } catch (error) {
            console.error('Error creating calendar event:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async checkConflicts(startTime, endTime) {
        try {
            const response = await calendar.events.list({
                auth: this.auth,
                calendarId: 'primary',
                timeMin: startTime,
                timeMax: endTime,
                maxResults: 1,
                singleEvents: true
            });

            return response.data.items.length > 0;
        } catch (error) {
            console.error('Error checking calendar conflicts:', error);
            return false;
        }
    }

    getAuthUrl() {
        return this.auth.generateAuthUrl({
            access_type: 'offline',
            scope: SCOPES
        });
    }

    async getTokens(code) {
        const { tokens } = await this.auth.getToken(code);
        return tokens;
    }
}

module.exports = {
    GoogleCalendarAPI,
    SCOPES
};