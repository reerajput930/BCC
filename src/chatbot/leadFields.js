// What the chat collects for a catering request or a complaint, in the order the email to the team
// lists it. Used by the chat's questions (intake.js) and the email (netlify/functions/chat-lead.js).
export const leadFields = {
  catering: [
    { id: 'event', label: 'Event type' },
    { id: 'date', label: 'Date' },
    { id: 'time', label: 'Serving time' },
    { id: 'guests', label: 'Guests' },
    { id: 'location', label: 'Location' },
    { id: 'diet', label: 'Vegetarian / non-vegetarian' },
    { id: 'allergies', label: 'Allergies / dietary needs' },
    { id: 'style', label: 'Food style' },
    { id: 'service', label: 'Pickup / delivery / service' },
    { id: 'name', label: 'Name' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone' },
  ],
  complaint: [
    { id: 'issue', label: 'Issue' },
    { id: 'platform', label: 'Ordered through' },
    { id: 'orderNumber', label: 'Order number' },
    { id: 'details', label: 'What happened' },
    { id: 'updates', label: 'Send updates via' },
    { id: 'name', label: 'Name' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone' },
  ],
}
