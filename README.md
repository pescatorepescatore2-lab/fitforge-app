[README.md](https://github.com/user-attachments/files/23954047/README.md)
# FitForge - Self-contained Expo app (ready to test)

This project is fully self-contained and uses AsyncStorage for auth and data. No external services (Supabase, OpenAI, etc.) are required.

## To run locally
1. Install dependencies:
   ```
   npm install
   ```
2. Start Expo:
   ```
   npx expo start
   ```
3. Open the project in Expo Go (scan QR) or run on simulator.

## Demo account
- Email: demo@fitforge.app
- Password: demo123

The app seeds a demo user and two workouts on first run.

## What is included
- Sign up / sign in (local storage)
- Create and list workouts
- Creative workout generator (local, no AI required)
- Profile editing
- Fully styled simple UI for testing in Expo Go

If you'd like, I can:
- Add export/import backup for workouts
- Add cloud sync with Supabase (I can prepare code and instructions)
- Add animated timers for workouts
- Convert to TypeScript and add linting
