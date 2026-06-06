# UTM Campus Transportation Guide Chatbot

UTM Campus Transportation Guide Chatbot is a mobile-style web prototype for helping Universiti Teknologi Malaysia users explore campus transport information. It provides a chat interface with quick replies for shuttle bus routes, parking availability, building directions, and common recovery flows when a user enters unclear input.

## Features

- Chat-style UI designed inside a phone frame.
- Quick replies for shuttle bus schedule, parking, directions, and other options.
- Text input handling for route queries such as `KTC to Library`.
- Simulated shuttle route cards with wait time, travel time, stops, and occupancy estimates.
- Simulated parking dashboards with capacity, rules, and alternative zone suggestions.
- Direction cards for walking, bus, and driving options.
- Offline-mode and unclear-query handling.
- Context-aware follow-up suggestions after route, parking, or direction interactions.

## Tech Stack

- HTML
- CSS
- Vanilla JavaScript

No build tool or backend service is required for the current prototype.

## Project Structure

```text
.
|-- index.html   Chatbot layout and initial UI
|-- script.js    Chat interaction logic and simulated transport responses
|-- style.css    Phone frame, chat, route, parking, and animation styles
`-- README.md
```

## Getting Started

### Option 1: Open Directly

Open `index.html` in a browser.

### Option 2: Use a Local Static Server

```bash
npx serve .
```

Then open the local URL shown in the terminal.

## Example Interactions

Try typing:

```text
KTC to Library
FE to KDOJ
Library to FC
bus schedule
parking
offline
reset
```

You can also use the quick reply buttons in the chat interface.

## Data and Logic Notes

The current project uses hardcoded demonstration data in `script.js`. It does not yet connect to a real shuttle schedule API, parking sensor API, map routing service, or natural-language backend.

The main interaction state is stored in the `JourneyContext` object, which tracks origin, destination, selected route, selected parking zone, last action, and unrecognized input count.

## Current Status

This is a frontend prototype focused on user experience, interaction flow, and transport-service presentation. A production version would need real data integrations, accessibility review, backend validation, and content updates from the campus transport authority.
