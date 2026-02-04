# ArtWhisper Frontend Routing

## Overview

The ArtWhisper frontend uses Next.js App Router for client-side routing with state-based route guards to prevent invalid state transitions.

## Route Structure

### Pages

- **`/`** - Home Screen
  - Entry point of the application
  - Displays service value proposition and CTA button
  - Resets session state when accessed

- **`/camera`** - Camera Capture Screen
  - Allows users to photograph artwork
  - Processes image and generates audio guide
  - Navigates to `/audio-guide` on successful capture
  - Returns to home on cancel

- **`/audio-guide`** - Audio Guide Screen
  - Displays artwork information and audio player
  - Allows tone selection and regeneration
  - Protected route: requires `artwork` and `audioGuide` state
  - Navigates to `/completion` when audio finishes

- **`/completion`** - Completion Screen
  - Displays completion message and next steps
  - Protected route: requires `artwork` state
  - Offers options to photograph another artwork or return home

## Route Guards

Route guards prevent invalid state transitions by checking required session state before rendering protected pages.

### Implementation

The `RouteGuard` component wraps protected pages and validates state:

```typescript
<RouteGuard requiredState="audioGuide" fallbackPath="/">
  {/* Protected content */}
</RouteGuard>
```

### Protected Routes

| Route | Required State | Fallback |
|-------|---|---|
| `/audio-guide` | `artwork` + `audioGuide` | `/` |
| `/completion` | `artwork` | `/` |

## State Management

Session state is managed using Zustand with persistence:

- **`artwork`** - Current artwork data
- **`audioGuide`** - Generated audio guide data
- **`preferredTone`** - User's tone preference (persisted)
- **`navigationHistory`** - Browser history stack (persisted)

### Session Lifecycle

1. User starts on `/` (home)
2. Clicks "Photograph Artwork" → navigates to `/camera`
3. Captures image → processes and navigates to `/audio-guide`
4. Listens to audio and completes → navigates to `/completion`
5. Selects next action → either `/camera` or `/` (session resets)

## Navigation Hooks

### `useNavigation()`

Custom hook for managing navigation with history support:

```typescript
const { navigate, goBack, canAccessRoute } = useNavigation()

// Navigate with history tracking
navigate('/camera')

// Go back to previous route
goBack()

// Check if route is accessible
if (canAccessRoute('/audio-guide')) {
  // Route is accessible
}
```

## Browser History Management

The application tracks navigation history in the Zustand store:

- **`pushHistory(path)`** - Add route to history stack
- **`popHistory()`** - Remove and return previous route

Browser back button is handled via `popstate` event listener in `useNavigation()` hook.

## Error Handling

If a user tries to access a protected route without required state:

1. Route guard detects missing state
2. User is redirected to fallback path (usually `/`)
3. Session is reset if needed

## Middleware

The `middleware.ts` file provides server-side route matching configuration but relies on client-side route guards for state validation.

## Best Practices

1. **Always use RouteGuard** for protected pages
2. **Reset session** when returning to home
3. **Use router.push()** for navigation (not direct links)
4. **Check state** before rendering protected content
5. **Handle errors gracefully** with fallback paths

## File Structure

```
frontend/
├── app/
│   ├── page.tsx                 # Home page
│   ├── layout.tsx               # Root layout
│   ├── camera/
│   │   ├── page.tsx             # Camera page
│   │   └── layout.tsx           # Camera layout
│   ├── audio-guide/
│   │   ├── page.tsx             # Audio guide page
│   │   └── layout.tsx           # Audio guide layout
│   └── completion/
│       ├── page.tsx             # Completion page
│       └── layout.tsx           # Completion layout
├── components/
│   ├── RouteGuard.tsx           # Route guard component
│   ├── HomeScreen.tsx
│   ├── CameraView.tsx
│   ├── AudioGuideScreen.tsx
│   ├── CompletionScreen.tsx
│   └── ToneSelectionModal.tsx
├── hooks/
│   ├── useNavigation.ts         # Navigation hook with history
│   ├── useApi.ts
│   ├── useCamera.ts
│   └── useAudioPlayback.ts
├── lib/
│   ├── store.ts                 # Zustand store with persistence
│   └── types.ts
└── middleware.ts                # Next.js middleware
```
