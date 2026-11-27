import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { ADMIN_SECRET_USERNAME, STORAGE_KEYS } from "../config/shopConfig";
import { translate, type Language, type TranslationKey } from "../i18n/translations";
import { catalogRepository } from "../services/catalogService";
import type { ClothingItem, NewClothingItem, Session } from "../types/models";

interface AppContextValue {
  ready: boolean;
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, vars?: Record<string, string>) => string;
  session: Session | null;
  continueWithDetails: (name: string, mobile: string) => Promise<void>;
  continueAsGuest: (mobile: string) => void;
  logout: () => Promise<void>;
  catalog: ClothingItem[];
  addItem: (input: NewClothingItem) => Promise<ClothingItem>;
  updateItem: (item: ClothingItem) => Promise<ClothingItem>;
  deleteItem: (id: string) => Promise<void>;
  resetCatalog: () => Promise<void>;
  previewCustomer: boolean;
  setPreviewCustomer: (value: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function optionalMobile(mobile: string): string | undefined {
  const trimmed = mobile.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseSession(raw: string | null): Session | null {
  if (!raw) {
    return null;
  }
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") {
      return null;
    }
    const record = value as Record<string, unknown>;
    const mobile = typeof record.mobile === "string" && record.mobile.trim() ? record.mobile : undefined;
    if ((record.role === "admin" || record.role === "user") && typeof record.name === "string" && record.name.trim()) {
      return { role: record.role, name: record.name, mobile };
    }
    return null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [language, setLanguageState] = useState<Language>("en");
  const [session, setSession] = useState<Session | null>(null);
  const [catalog, setCatalog] = useState<ClothingItem[]>([]);
  const [previewCustomer, setPreviewCustomer] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [storedLanguage, storedSession, storedCatalog] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE),
        AsyncStorage.getItem(STORAGE_KEYS.SESSION),
        catalogRepository.loadCatalog(),
      ]);
      if (!active) {
        return;
      }
      setLanguageState(storedLanguage === "hi" ? "hi" : "en");
      setSession(parseSession(storedSession));
      setCatalog(storedCatalog);
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return catalogRepository.subscribeCatalog?.((items) => {
      setCatalog(items);
    });
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    void AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, next);
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string>) => translate(language, key, vars),
    [language],
  );

  const continueWithDetails = useCallback(async (name: string, mobile: string) => {
    const trimmedName = name.trim();
    const trimmedMobile = optionalMobile(mobile);
    if (trimmedName === ADMIN_SECRET_USERNAME) {
      const next: Session = { role: "admin", name: trimmedName, mobile: trimmedMobile };
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(next));
      setPreviewCustomer(false);
      setSession(next);
      return;
    }
    if (trimmedName.length > 0) {
      const next: Session = { role: "user", name: trimmedName, mobile: trimmedMobile };
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(next));
      setSession(next);
      return;
    }
    setSession({ role: "anonymous", mobile: trimmedMobile });
  }, []);

  const continueAsGuest = useCallback((mobile: string) => {
    setSession({ role: "anonymous", mobile: optionalMobile(mobile) });
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
    setPreviewCustomer(false);
    setSession(null);
  }, []);

  const addItem = useCallback(async (input: NewClothingItem) => {
    const item = await catalogRepository.addItem(input);
    setCatalog((current) => [item, ...current.filter((existing) => existing.id !== item.id)]);
    return item;
  }, []);

  const updateItem = useCallback(async (item: ClothingItem) => {
    const saved = await catalogRepository.updateItem(item);
    setCatalog((current) => current.map((existing) => (existing.id === saved.id ? saved : existing)));
    return saved;
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    await catalogRepository.deleteItem(id);
    setCatalog((current) => current.filter((item) => item.id !== id));
  }, []);

  const resetCatalog = useCallback(async () => {
    const items = await catalogRepository.resetCatalog();
    setCatalog(items);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      language,
      setLanguage,
      t,
      session,
      continueWithDetails,
      continueAsGuest,
      logout,
      catalog,
      addItem,
      updateItem,
      deleteItem,
      resetCatalog,
      previewCustomer,
      setPreviewCustomer,
    }),
    [
      ready,
      language,
      setLanguage,
      t,
      session,
      continueWithDetails,
      continueAsGuest,
      logout,
      catalog,
      addItem,
      updateItem,
      deleteItem,
      resetCatalog,
      previewCustomer,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error("useApp must be used within AppProvider");
  }
  return value;
}
