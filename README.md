# ArtWhisper

Personalized audio guides for artwork in galleries and museums.

## Project Structure

```
artwhisper/
├── frontend/          # Next.js React application
│   ├── app/          # Next.js app directory
│   ├── components/   # React components
│   ├── hooks/        # Custom React hooks
│   ├── lib/          # Utilities, types, and API client
│   └── public/       # Static assets
├── backend/          # Node.js Express server
│   ├── src/
│   │   ├── config/   # Configuration files
│   │   ├── middleware/
│   │   ├── routes/   # API routes
│   │   ├── services/ # Business logic services
│   │   ├── types/    # TypeScript type definitions
│   │   └── index.ts  # Entry point
│   └── dist/         # Compiled JavaScript
└── package.json      # Root workspace configuration
```

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies for all workspaces:

```bash
npm install
```

2. Set up environment variables:

```bash
# Frontend
cp frontend/.env.example frontend/.env.local

# Backend
cp backend/.env.example backend/.env
```

3. Configure API keys in `.env` files:
   - Google Cloud Vision API key
   - Google Cloud Text-to-Speech API key
   - LLM API key (OpenAI or similar)

## Development

Run both frontend and backend in development mode:

```bash
npm run dev
```

Or run them separately:

```bash
# Frontend (port 3000)
npm run dev --workspace=frontend

# Backend (port 3001)
npm run dev --workspace=backend
```

## Build

Build both frontend and backend:

```bash
npm run build
```

## Scripts

- `npm run dev` - Start development servers
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run linter

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/artwork/recognize` - Recognize artwork from image
- `POST /api/audio/generate` - Generate audio guide

## Technology Stack

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Zustand (state management)
- React Query (server state)

### Backend
- Node.js
- Express
- TypeScript
- Google Cloud Vision API
- Google Cloud Text-to-Speech API
- OpenAI API (or similar LLM)

## License

MIT
