# Support CRM System

A full-stack customer support ticketing system built with Node.js, React, and SQLite.

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: SQLite

## Features
- Create support tickets with customer info
- Auto-generated ticket ID (TKT-001, TKT-002...)
- List all tickets in a clean table view
- Search tickets by name, email, ID, or description
- Filter tickets by status (Open, In Progress, Closed)
- Set ticket priority (Low, Medium, High)
- View and update ticket details
- Add notes and comments to tickets
- Dashboard with ticket counts and progress bars
- Mobile responsive design

## API Endpoints
- POST /api/tickets — Create a new ticket
- GET /api/tickets — List all tickets with search and filter
- GET /api/tickets/:ticket_id — Get single ticket with notes
- PUT /api/tickets/:ticket_id — Update status, priority and add note
- GET /api/tickets/stats/summary — Get dashboard statistics

## Setup Instructions

### Backend
cd backend
npm install
node server.js

### Frontend
cd frontend
npm install
npm run dev

### Environment Variables
Create a .env file in the backend folder:
PORT=5000

## Live Demo
[Your Render URL here]

## GitHub Repository
[Your GitHub URL here]