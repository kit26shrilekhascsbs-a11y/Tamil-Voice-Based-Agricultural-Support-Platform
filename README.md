# Uzhavar Kural

Tamil voice-first agricultural support platform prototype for small farmers.

## Features
- Tamil and English language selection for key welcome text
- Browser-based voice input and spoken text output
- Crop problem submission
- Sample expert matching by crop name
- Request ID generation and request status lookup
- JSON-file storage for submitted requests

## Technologies
HTML, CSS, JavaScript, Node.js, Express.js, Web Speech APIs.

## Run locally
1. Install Node.js.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm start`.
5. Open http://localhost:3000.

## GitHub upload
Upload the complete folder contents to a new GitHub repository. Keep the `public` and `data` folders in their existing locations.

## Prototype limitations
- Expert records are fictional sample data; replace them with verified experts before real use.
- Expert matching is a simple exact crop-name match, not intelligent diagnosis.
- Requests are stored in a local JSON file, which is not suitable for a multi-user production deployment.
- Request status remains `Received`; no expert notification, live call, or real-time status workflow is implemented.
- Browser speech recognition support varies by browser and device. Tamil speech support should be tested on target devices.
- Do not use this prototype as a substitute for verified agricultural advice.
