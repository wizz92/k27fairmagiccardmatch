# Block Runner 3D

A professional-grade 3D endless runner built with Expo, React Three Fiber, and Zustand. This application is a fully functional clone of the "Mr Runner" style gameplay, featuring lane-based movement, gestures, persistence, and a meta-game shop system.

## Features

- **3D Engine**: Powered by `@react-three/fiber` and `three.js` with optimized segment recycling.
- **Dynamic Physics**: Lane switching, jumping, and rolling with smooth LERP animations.
- **State Management**: Zustand-driven store with AsyncStorage persistence for coins, high scores, and unlocks.
- **Localization**: Full support for English and German (i18n-js).
- **Meta Progression**: Skin shop, World themes, Achievement tracking, and daily Missions.
- **High Performance**: Uses `useFrame` for logic loops and avoids React re-renders for core physics.

## Prerequisites

- **Node.js** (v18 or newer)
- **Expo CLI** (`npm install -g expo-cli`)
- **iOS/Android Simulator** or a physical device with Expo Go.

## Installation

1. Clone or download the project.
2. Install dependencies:
    `npm install`
3. If running on a physical device or native simulator (recommended for 3D):
    `npx expo prebuild`

## Running the Application

- **Development Mode**:
    `npx expo start`
- **Android**:
    `npx expo run:android`
- **iOS**:
    `npx expo run:ios`

## Game Controls

- **Start**: Press "START GAME" in the main menu.
- **Change Lane**: Swipe Left or Right.
- **Jump**: Swipe Up.
- **Roll**: Swipe Down.
- **Pause**: Tap the Pause icon in the HUD.

## Project Structure

- `app/`: Expo Router routes and UI screens.
- `src/components/game/`: All 3D components (Player, Track, Obstacles).
- `src/components/ui/`: HUD and on-screen overlays.
- `src/store/`: Zustand global state management.
- `src/context/`: Game-specific logic context for high-performance updates.
- `src/constants/`: Game data, theme configurations, skin prices.

## Troubleshooting

- **Performance Issues**: Ensure "High Quality GFX" is toggled off in settings if running on older devices.
- **Gesture Lag**: The app uses `react-native-gesture-handler` for low-latency input. Ensure you are not running in a web browser without touch support.
- **Missing Fonts**: Fonts are loaded via `@expo-google-fonts`. Ensure you have an internet connection on the first run.
