# GO-Task

A beautiful and powerful task management app built with React Native & Expo.

## Features

- ✅ Full task management (add, edit, delete)
- 📁 Task categorization with custom colors
- 🎯 Four priority levels (Low, Medium, High, Critical)
- 📅 Deadlines with date/time picker
- 🔄 Recurring tasks (daily, weekly, monthly, custom)
- 🔍 Search and filter functionality
- 📊 Daily progress dashboard with charts
- 💬 Daily motivational quotes
- 🎉 Confetti celebration when all tasks complete
- 🌙 Light & Dark mode themes

## Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI
- Expo Go app on your phone (for testing)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Scan the QR code with Expo Go (Android) or Camera app (iOS)

## Project Structure

```
GO-Task/
├── App.js                    # Entry point
├── src/
│   ├── components/           # Reusable UI components
│   ├── screens/              # App screens
│   ├── navigation/           # Navigation setup
│   ├── context/              # React Context providers
│   ├── services/             # Business logic & API
│   ├── utils/                # Helper functions
│   └── theme/                # Theming system
└── assets/                   # Images and fonts
```

## Tech Stack

- React Native with Expo
- React Navigation (Bottom Tabs + Stack)
- AsyncStorage for data persistence
- React Native Reanimated for animations
- React Native Chart Kit for visualizations
- Expo Linear Gradient for styling

## License

MIT
