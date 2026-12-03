import { Linking } from "react-native";

export const SHOP_NAME = "Sahu Vastralay";
export const SHOP_PHONE = "+919648132984";
export const SHOP_WHATSAPP = "919648132984";
export const SHOP_MAPS_URL = "https://maps.app.goo.gl/ykWZSPqPp1wE8ZEz6";
export const ADMIN_SECRET_USERNAME = "SAHU_VASTRALAY_ADMIN";

export const STORAGE_KEYS = {
  SESSION: "@sahu_vastralay_session",
  LANGUAGE: "@sahu_vastralay_lang",
  CATALOG: "@sahu_vastralay_catalog",
} as const;

export function callUrl(): string {
  return `tel:${SHOP_PHONE}`;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export async function openUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
