# BUILD SPECIFICATION: Sahu Vastralay Mobile App (Frontend-Only MVP)

Build a complete, runnable, **frontend-only** cross-platform mobile application in **React Native (Expo + TypeScript)** for **Sahu Vastralay**, a family-run Indian clothing store managed by a father and brother in a local market.

Everything must run completely on the client side using local device storage (`@react-native-async-storage/async-storage`) with zero backend required right now, while keeping data operations cleanly isolated inside `src/services/` so a backend (REST API, Firebase, Supabase, etc.) can be integrated later with minimal changes.

Write complete, working TypeScript code across all files in a single pass—do not leave placeholder `TODO` stubs in core flows, ensure strict TypeScript types with zero errors, and make sure the app works smoothly on both **Android and iOS**.

---

## 1. Business Context & Core Objectives
- **Shop Name:** Sahu Vastralay
- **Management:** Family-run business managed by the owner's father and brother
- **Shop Mobile Number:** `+919648132984`
- **Shop Location Link (Google Maps):** `https://share.google/AUzb7xGJoHRyHtoAG`
- **Primary Goal:** Provide a mobile catalog where the shop owners can upload the latest available clothes (photos, prices, categories, and tags), and customers can browse items on their phones and **directly call** (`+919648132984`) or **message on WhatsApp** to inquire or reserve items.
- **Scope Boundary:** This is a catalog + direct inquiry/calling app. Do **not** build an online payment gateway, checkout cart, or order-tracking system.

---

## 2. Tech Stack, Dependencies & Folder Structure
- **Framework:** React Native with TypeScript (compatible with both Android and iOS via Expo).
- **Frontend-Only Persistence:** `@react-native-async-storage/async-storage` for persisting:
  1. Named customer / admin session (`@sahu_vastralay_session`) — *never* for anonymous users.
  2. Selected UI language (`@sahu_vastralay_lang`) — defaults to `"en"`.
  3. Clothing catalog items (`@sahu_vastralay_catalog`) — seeded with initial sample items on first launch, and mutated locally via Add / Edit / Delete in the Admin flow.
- **Future Backend Readiness:** Isolate all catalog read/write/seed/reset logic inside `src/services/catalogService.ts` behind a clean interface (`CatalogRepository`), so screens and context never depend directly on storage internals.
- **Media & External Intents:**
  - `expo-image-picker` for selecting photos from the device gallery or capturing photos with the camera.
  - React Native `Linking` for direct phone calls (`tel:+919648132984`), WhatsApp messages (`https://wa.me/919648132984?...`), and Google Maps (`https://share.google/AUzb7xGJoHRyHtoAG`).

Create this exact folder structure:

```text
App.tsx
src/
  config/
    shopConfig.ts
  theme/
    colors.ts
  i18n/
    translations.ts
  types/
    models.ts
  services/
    catalogService.ts
  context/
    AppContext.tsx
  screens/
    EntryScreen.tsx
    UserHomeScreen.tsx
    AdminDashboardScreen.tsx
  components/
    HeaderBar.tsx
    ShopInfoCard.tsx
    ClothingCard.tsx
    ItemDetailModal.tsx
    AddEditItemModal.tsx
```

---

## 3. Configuration (`src/config/shopConfig.ts`)
Set the following constants in `src/config/shopConfig.ts`:
- `SHOP_NAME = "Sahu Vastralay"`
- `SHOP_PHONE = "+919648132984"`
- `SHOP_WHATSAPP = "919648132984"` *(Country code + number without `+` or spaces for `https://wa.me/`)*
- `SHOP_MAPS_URL = "https://share.google/AUzb7xGJoHRyHtoAG"`
- `ADMIN_SECRET_USERNAME = "SAHU_VASTRALAY_ADMIN"` *(Secret username known only to the shop owners)*
- Storage keys:
  - `STORAGE_KEYS.SESSION = "@sahu_vastralay_session"`
  - `STORAGE_KEYS.LANGUAGE = "@sahu_vastralay_lang"`
  - `STORAGE_KEYS.CATALOG = "@sahu_vastralay_catalog"`

---

## 4. Visual Design & Light Color Theme (`src/theme/colors.ts`)
Implement a **Warm Boutique Light Theme** designed to feel welcoming, trustworthy, and tailored to Indian textiles so fabric colors look natural and vibrant:
- `background: "#FAF7F2"` *(Warm Ivory / Off-White main canvas)*
- `surface: "#FFFFFF"` *(Crisp White cards and modals)*
- `surfaceAlt: "#F3ECE1"` *(Soft Sand for unselected filter chips and secondary badges)*
- `border: "#E5DAC8"` *(Subtle warm border for cards and inputs)*
- `primary: "#8B1E3F"` *(Royal Maroon / Crimson for headers, active tabs, and primary Call actions)*
- `primaryDark: "#69142E"` *(Deep Maroon for pressed states)*
- `accent: "#D49A3A"` *(Warm Gold for price highlights, new arrival accents, and boutique dividers)*
- `whatsapp: "#25D366"` *(WhatsApp Green for direct WhatsApp buttons)*
- `danger: "#C62828"` *(Alert Red for delete actions and logout/reset actions)*
- `textPrimary: "#1F1A17"` *(Deep Charcoal for titles and prices)*
- `textSecondary: "#6B625B"` *(Warm Slate for tags, subtitles, and helper text)*
- `textOnPrimary: "#FFFFFF"` *(White text on primary/accent/WhatsApp buttons)*

---

## 5. Bilingual Support: English (Primary) & Hindi (`src/i18n/translations.ts`)
- **Default / Primary Language:** English (`"en"`).
- **Secondary Language:** Hindi (`"hi"`).
- Provide a prominent one-tap language switcher (`EN / हिं`) in the header so users can switch languages at any time.
- Persist the selected language in `AsyncStorage` (`@sahu_vastralay_lang`).
- Translate all UI elements cleanly in both English and Hindi:
  - Entry screen headings, placeholders, Continue button, Skip/Guest button, and role helper notes
  - Shop info labels (Location / Google Maps, Call Shop `+919648132984`, WhatsApp)
  - Categories and tags
  - Item card labels, detail modal actions, and pre-filled WhatsApp inquiry message
  - Admin screen titles, form fields, publish/update/delete buttons, preview customer view toggle, and logout button

---

## 6. Entry Flow, Role Routing, Session Persistence & Logout
Build `EntryScreen.tsx` and manage state in `AppContext.tsx` with no OTP, password, or backend auth calls:

### Input Fields on Entry Screen
1. **Name** (Optional text input)
2. **Mobile Number** (Optional numeric input)
3. **Continue** button (primary action)
4. **Skip / Continue as Guest** button (secondary action)

### Exact Routing & Persistence Rules
1. **Admin Bypass (`role: "admin"`):**
   - When the user enters a name whose trimmed value matches `ADMIN_SECRET_USERNAME` (`"SAHU_VASTRALAY_ADMIN"`):
     - Create session `{ role: "admin", name: trimmedName, mobile: trimmedMobile || undefined }`.
     - **Save** session in `AsyncStorage` (`@sahu_vastralay_session`).
     - Route directly to `AdminDashboardScreen`.
2. **Named Customer (`role: "user"`):**
   - When the user enters a non-empty name (not matching `"SAHU_VASTRALAY_ADMIN"`), with or without a mobile number, and taps **Continue**:
     - Create session `{ role: "user", name: trimmedName, mobile: trimmedMobile || undefined }`.
     - **Save** session in `AsyncStorage` (`@sahu_vastralay_session`).
     - Route to `UserHomeScreen`.
3. **Anonymous / Skipped User (`role: "anonymous"`):**
   - When the user taps **Skip / Continue as Guest**, OR taps **Continue** with an empty name:
     - Set in-memory session `{ role: "anonymous", mobile: trimmedMobile || undefined }`.
     - **Do NOT persist** this session to `AsyncStorage`.
     - Route to `UserHomeScreen`.
     - On cold app launch/restart, if no persisted session exists in `AsyncStorage`, always start on `EntryScreen` so anonymous sessions are never kept across app restarts.
4. **Logout:**
   - Provide a **Logout** action in `HeaderBar.tsx` (and in `AdminDashboardScreen.tsx`).
   - When tapped, remove `@sahu_vastralay_session` from `AsyncStorage`, clear active session and preview mode, and return to `EntryScreen`.

---

## 7. Clothing Categories, Tags & Catalog Data Model (`src/types/models.ts` & `src/services/catalogService.ts`)

### Categories (`CategoryId`)
1. `"saree"` — **Saree** (साड़ी)
2. `"pant"` — **Pant** (पैंट) — supports both **Unstitched Cloth (for tailoring)** and **Readymade**, for **Men** and **Kids**
3. `"shirt"` — **Shirt** (शर्ट) — supports both **Unstitched Cloth (for tailoring)** and **Readymade**, for **Men** and **Kids**
4. `"ladies_suit"` — **Ladies Suit** (लेडीज सूट) — **Unstitched Suit Cloth**

### Tags (`TagId`)
- `"unstitched_cloth"` — Unstitched Cloth / बिना सिला कपड़ा
- `"readymade"` — Readymade / रेडीमेड
- `"men"` — Men / पुरुष
- `"kids"` — Kids / बच्चे
- `"women"` — Women / महिला
- `"new_arrival"` — New Arrival / नया स्टॉक

### Item Schema (`ClothingItem`)
- `id: string`
- `photoUri: string`
- `price: number` (rendered with Indian Rupee symbol `₹`, e.g., `₹750`)
- `category: CategoryId`
- `tags: TagId[]`
- `createdAt: number`

### Initial Catalog & Persistence
- Seed realistic sample items across **Saree**, **Pant** (both Unstitched Cloth and Readymade for Men & Kids), **Shirt** (both Unstitched Cloth and Readymade for Men & Kids), and **Ladies Suit** (Unstitched Cloth) using reliable sample image URLs when no catalog exists yet in `AsyncStorage`.
- Persist all additions, edits, and deletions to `AsyncStorage` (`@sahu_vastralay_catalog`) and expose clean service methods (`loadCatalog`, `addItem`, `updateItem`, `deleteItem`, `resetCatalog`) so a backend database can be plugged in later.

---

## 8. User Flow Requirements (`UserHomeScreen.tsx`)
1. **Front-Facing Shop Info Card (`ShopInfoCard.tsx`):**
   - Displayed prominently at the top of the user screen so customers immediately see how to reach or visit the shop:
     - **Shop Location** button -> opens `https://share.google/AUzb7xGJoHRyHtoAG` via `Linking.openURL`
     - **Direct Call** (`+919648132984`) button -> triggers `tel:+919648132984` via `Linking.openURL`
     - **WhatsApp** (`919648132984`) button -> opens `https://wa.me/919648132984?text=...` via `Linking.openURL`
2. **Category & Tag Filtering:**
   - Filter by Category (`All`, `Saree`, `Pant`, `Shirt`, `Ladies Suit`) and filter by Tag (`All Tags`, `Unstitched Cloth`, `Readymade`, `Men`, `Kids`, `Women`, `New Arrival`).
   - Filtering updates the displayed items immediately.
3. **Clothing Cards & Detail Modal (`ClothingCard.tsx` & `ItemDetailModal.tsx`):**
   - Each card shows **Photo**, **Price (`₹`)**, **Category**, and **Tag badges**.
   - Tapping a card opens `ItemDetailModal` showing a larger photo, price (`₹`), category, tags, and two direct actions:
     - **Call Shop** (`tel:+919648132984`)
     - **WhatsApp About Item** (`https://wa.me/919648132984` pre-filled with the item's category, tags, and price `₹` in English or Hindi depending on the active language).

---

## 9. Admin Flow Requirements (`AdminDashboardScreen.tsx` & `AddEditItemModal.tsx`)
When logged in via the secret Admin Username (`SAHU_VASTRALAY_ADMIN`):
1. **Add New Item (`AddEditItemModal.tsx`):**
   - Choose a photo from gallery or capture via camera using `expo-image-picker` (with permission handling and clear alerts).
   - Enter numeric **Price** (`₹`).
   - Select **Category** (`Saree`, `Pant`, `Shirt`, `Ladies Suit`).
   - Select one or more **Tags** (`Unstitched Cloth`, `Readymade`, `Men`, `Kids`, `Women`, `New Arrival`).
   - Save / Publish so the item immediately becomes visible in the User Flow.
2. **Edit & Delete Items:**
   - Edit any existing item's photo, price, category, or tags, or delete sold-out items (with confirmation).
3. **Customer View Preview & Logout:**
   - Include a toggle to preview the **Customer View** (`UserHomeScreen`) and return to the **Admin Panel** without logging out, alongside a **Logout** button.

---

## 10. Deliverable Instructions
- Generate every file listed in Section 2 with complete, clean, well-typed TypeScript code.
- Ensure `App.tsx` wraps the app in the context provider and handles loading, entry screen routing, user screen routing, and admin screen routing (including customer preview toggle).
- After generating the files, provide a concise summary of the architecture and how to run the app.