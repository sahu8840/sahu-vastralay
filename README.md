# Sahu Vastralay

A frontend-only React Native (Expo) clothing catalog for Android and iOS. Catalog items and sessions are stored locally on the device with AsyncStorage.

## Run with Android Studio

### 1. Install prerequisites

- Android Studio (latest stable)
- Android SDK Platform 35 or later
- Android SDK Platform Tools
- Android Emulator
- Node.js 20 or 22

In Android Studio, open **SDK Manager → SDK Platforms** and install the latest Android platform. Then open **SDK Tools** and install:

- Android SDK Platform-Tools
- Android Emulator
- Android SDK Build-Tools

Create an emulator in **Device Manager** and start it.

### 2. Configure environment variables

Add these directories to the Windows `ANDROID_HOME` environment variable:

- `ANDROID_HOME`: `%LOCALAPPDATA%\Android\Sdk`
- Add `%LOCALAPPDATA%\Android\Sdk\platform-tools` to `Path`
- Add `%LOCALAPPDATA%\Android\Sdk\emulator` to `Path`

Open a new PowerShell window and confirm:

```powershell
adb devices
```

The running emulator should appear as a device.

### 3. Install and start the app

```powershell
cd C:\Users\abhi8\OneDrive\Documents\projects\sahu-vastralay
npm install
npm run typecheck
npm start
```

To start Metro and open the app in the Android emulator directly:

```powershell
npm run android
```

Alternatively, keep `npm start` running and press `a` in the Expo terminal after the emulator has started.

For the best Windows experience, avoid running `node_modules` inside cloud-synced directories if Android build tools report file-lock or symlink errors. A local copy such as `C:\Projects\sahu-vastralay` is recommended.

## Admin access

At the entry screen, enter this exact name:

```text
SAHU_VASTRALAY_ADMIN
```

The admin session is stored in AsyncStorage. The app supports add, edit, delete, reset, customer preview, and logout flows.

## Useful commands

- `npm start` — start Metro
- `npm run android` — start Expo for Android
- `npm run typecheck` — run strict TypeScript checks
- `npx expo-doctor` — verify Expo dependencies
- `npx expo start --clear` — clear the Metro cache
