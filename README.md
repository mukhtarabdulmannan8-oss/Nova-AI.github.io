# Nova AI

A ChatGPT-style AI web application built with HTML/CSS/JavaScript, Node.js, Express and the OpenAI Responses API.

## Features

- Chat interface
- Multiple local conversations
- Conversation history in browser storage
- New chat / clear chats
- Mobile responsive UI
- Optional web-search mode
- Backend API so the secret API key is not placed in frontend JavaScript
- Easy to customize for school, coding, or your voting project

## Requirements

- Node.js 18+
- An OpenAI API key

## Setup

1. Open a terminal in this folder.
2. Run:

```bash
npm install
```

3. Copy `.env.example` to `.env`.
4. Put your API key in `.env`.
5. Run:

```bash
npm start
```

6. Open:

http://localhost:3000

## Important

Never put your API key directly inside `public/app.js` or other browser code. Keep it on the server in `.env`.

The application uses the OpenAI Responses API. Model names and available tools can change, so check the current OpenAI documentation when upgrading the project.