# Simple Speed - Absolute Pitch Trainer

An Angular application for pitch training that integrates various game components.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm start
   ```

3. Build for production:
   ```
   npm run build
   ```

## Project Structure

- `src/` - Angular application source code
- `dist/` - Compiled output
- `sounds/` - Audio files used by the application

## Integrating Game Components

The following game components will be integrated into this Angular application:

- IntervalFlashcards
- IntervalNoteIdentifier
- NoteIdentifier
- SimpleNotePlayer
- SimpleSpeed

### Integration Steps

1. Create Angular components for each game:
   ```
   ng generate component games/interval-flashcards
   ng generate component games/interval-note-identifier
   ng generate component games/note-identifier
   ng generate component games/simple-note-player
   ng generate component games/simple-speed
   ```

2. Move the game-specific code from each game folder into the corresponding Angular component.

3. Update imports and dependencies to work within the Angular framework.

4. Create a routing module to navigate between different games:
   ```
   ng generate module app-routing --flat --module=app
   ```

5. Configure routes in the app-routing.module.ts file to navigate to each game component.

## Legacy Build

The original build process is preserved as a legacy option:
```
npm run legacy-build
```

## Notes

- The application uses Angular 17.0.0
- TypeScript 5.2.2 is used for type safety
- The sounds directory contains audio files used by the games