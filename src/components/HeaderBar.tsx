import { Pressable, StyleSheet, Text, View } from "react-native";

import { SHOP_NAME } from "../config/shopConfig";
import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";

export function HeaderBar() {
  const { language, setLanguage, session, logout, t } = useApp();

  return (
    <View style={styles.bar}>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {SHOP_NAME}
      </Text>
      <View style={styles.actions}>
        <View style={styles.langSwitch}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: language === "en" }}
            testID="lang-en"
            onPress={() => setLanguage("en")}
            style={[styles.langButton, language === "en" && styles.langButtonActive]}
          >
            <Text style={[styles.langText, language === "en" && styles.langTextActive]}>EN</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: language === "hi" }}
            testID="lang-hi"
            onPress={() => setLanguage("hi")}
            style={[styles.langButton, language === "hi" && styles.langButtonActive]}
          >
            <Text style={[styles.langText, language === "hi" && styles.langTextActive]}>हिं</Text>
          </Pressable>
        </View>
        {session ? (
          <Pressable accessibilityRole="button" testID="header-logout" onPress={() => void logout()} hitSlop={8}>
            <Text style={styles.logout}>{t("logout")}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 8,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  title: {
    color: colors.textOnPrimary,
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  langSwitch: {
    flexDirection: "row",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
    overflow: "hidden",
  },
  langButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  langButtonActive: {
    backgroundColor: colors.surface,
  },
  langText: {
    color: colors.textOnPrimary,
    fontWeight: "700",
    fontSize: 14,
  },
  langTextActive: {
    color: colors.primary,
  },
  logout: {
    color: colors.accent,
    fontWeight: "700",
    fontSize: 14,
  },
});
