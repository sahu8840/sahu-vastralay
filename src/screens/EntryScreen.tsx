import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SHOP_NAME } from "../config/shopConfig";
import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";

export function EntryScreen() {
  const { t, continueWithDetails, continueAsGuest } = useApp();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onContinue() {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    try {
      await continueWithDetails(name, mobile);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
      >
        <View style={styles.mark}>
          <Text style={styles.markText}>SV</Text>
        </View>
        <Text style={styles.shop}>{SHOP_NAME}</Text>
        <View style={styles.divider} />
        <Text style={styles.family}>{t("familyLine")}</Text>
        <Text style={styles.title}>{t("entryTitle")}</Text>
        <Text style={styles.subtitle}>{t("entrySubtitle")}</Text>

        <View style={styles.form}>
          <Text style={styles.label}>{t("nameLabel")}</Text>
          <TextInput
            testID="name-input"
            value={name}
            onChangeText={setName}
            placeholder={t("namePlaceholder")}
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="words"
            autoCorrect={false}
            style={styles.input}
          />
          <Text style={styles.label}>{t("mobileLabel")}</Text>
          <TextInput
            testID="mobile-input"
            value={mobile}
            onChangeText={(value) => setMobile(value.replace(/[^\d+]/g, "").slice(0, 15))}
            placeholder={t("mobilePlaceholder")}
            placeholderTextColor={colors.textSecondary}
            keyboardType="phone-pad"
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            testID="continue-button"
            disabled={submitting}
            onPress={() => void onContinue()}
            style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed, submitting && styles.disabled]}
          >
            <Text style={styles.primaryText}>{t("continue")}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID="guest-button"
            onPress={() => continueAsGuest(mobile)}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>{t("skipGuest")}</Text>
          </Pressable>
          <Text style={styles.helper}>{t("roleHelper")}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  mark: {
    alignSelf: "center",
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  markText: {
    color: colors.textOnPrimary,
    fontWeight: "800",
    fontSize: 24,
    letterSpacing: 1,
  },
  shop: {
    marginTop: 14,
    textAlign: "center",
    color: colors.primary,
    fontSize: 26,
    fontWeight: "800",
  },
  divider: {
    alignSelf: "center",
    marginTop: 10,
    width: 64,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  family: {
    marginTop: 10,
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 14,
  },
  title: {
    marginTop: 22,
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 6,
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  form: {
    marginTop: 18,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
  },
  label: {
    color: colors.textPrimary,
    fontWeight: "700",
    marginTop: 4,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
    color: colors.textPrimary,
    fontSize: 16,
  },
  primary: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryPressed: {
    backgroundColor: colors.primaryDark,
  },
  primaryText: {
    color: colors.textOnPrimary,
    fontWeight: "700",
    fontSize: 16,
  },
  secondary: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
  },
  secondaryText: {
    color: colors.textPrimary,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  helper: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.7,
  },
});
