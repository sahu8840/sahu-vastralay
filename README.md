# Sahu Vastralay

A React Native (Expo) clothing catalog for Android and iOS. Once Supabase is configured, catalog items and photos are shared in the cloud. AsyncStorage is used for language, named/customer sessions, and a local fallback before Supabase is configured.

## Shared cloud catalog setup (free/minimal)

### 1. Create a Supabase project

1. Create a project at <https://supabase.com>.
2. Open **Project Settings → API**.
3. Copy:
   - Project URL
   - `anon` public key

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Do not place the Supabase `service_role` key in this app.

### 2. Create the database and public photo bucket

Open **SQL Editor** in Supabase, paste `supabase_setup.sql`, and run it.

The setup script creates:

- `clothing_items` table
- `clothing-photos` public storage bucket
- Public read/write catalog policies
- Public photo upload/read/delete policies

This intentionally has no user authentication: all app users can view the catalog, and the app's existing secret admin flow can manage it. No Supabase login is required.

> Public write policies allow anyone with the app/configuration to modify data. This is intentionally minimal, but should become admin-only RLS authentication before a public commercial launch.

### 3. Install and start

```powershell
cd C:\Projects\sahu-vastralay
npm install
npm run typecheck
npm start -- --clear
```

Start an Android emulator and press `a`, or scan the QR code with Expo Go.

### 4. Add or edit products

Enter the existing admin secret name:

```text
SAHU_VASTRALAY_ADMIN
```

Then use **Add new item**. Selected photos are uploaded to `clothing-photos/items/` and catalog details are inserted into `clothing_items`. Add, edit, delete, and reset operations update the shared catalog live on all open customer apps.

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
