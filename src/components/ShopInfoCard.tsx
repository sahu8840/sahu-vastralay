import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { callUrl, openUrl, SHOP_MAPS_URL, SHOP_PHONE, whatsappUrl } from "../config/shopConfig";
import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";

export function ShopInfoCard() {
  const { t } = useApp();
  const [busy, setBusy] = useState(false);

  async function open(url: string) {
    if (busy) {
      return;
    }
    setBusy(true);
    const opened = await openUrl(url);
    setBusy(false);
    if (!opened) {
      Alert.alert(t("linkFailedTitle"), t("couldNotOpenLink"));
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>{t("familyLine")}</Text>
      <Text style={styles.note}>{t("reachShop")}</Text>
      <View style={styles.divider} />
      <Pressable
        accessibilityRole="button"
        testID="shop-location"
        style={({ pressed }) => [styles.locationButton, pressed && styles.pressed]}
        onPress={() => void open(SHOP_MAPS_URL)}
      >
        <Text style={styles.locationLabel}>{t("shopLocation")}</Text>
        <Text style={styles.locationHint}>{t("openMaps")}</Text>
      </Pressable>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          testID="shop-call"
          style={({ pressed }) => [styles.callButton, pressed && styles.pressedDark]}
          onPress={() => void open(callUrl())}
        >
          <Text style={styles.actionText}>{t("callShop", { phone: SHOP_PHONE })}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          testID="shop-whatsapp"
          style={({ pressed }) => [styles.whatsappButton, pressed && styles.pressed]}
          onPress={() => void open(whatsappUrl(t("whatsappGeneralMessage")))}
        >
          <Text style={styles.actionText}>{t("whatsapp")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 10,
  },
  kicker: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 15,
  },
  note: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    height: 3,
    width: 56,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  locationButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 2,
  },
  locationLabel: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 15,
  },
  locationHint: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  callButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  whatsappButton: {
    flex: 1,
    backgroundColor: colors.whatsapp,
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  actionText: {
    color: colors.textOnPrimary,
    fontWeight: "700",
    fontSize: 13,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.88,
  },
  pressedDark: {
    backgroundColor: colors.primaryDark,
  },
});
