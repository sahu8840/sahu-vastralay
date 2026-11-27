import { useEffect, useState } from "react";
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { callUrl, openUrl, SHOP_PHONE, whatsappUrl } from "../config/shopConfig";
import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";
import { formatInr, sortTags, type ClothingItem } from "../types/models";

interface ItemDetailModalProps {
  item: ClothingItem | null;
  onClose: () => void;
}

export function ItemDetailModal({ item, onClose }: ItemDetailModalProps) {
  const { t } = useApp();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item?.id]);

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

  const message = item
    ? t("whatsappItemMessage", {
        category: t(item.category),
        tags: sortTags(item.tags)
          .map((tag) => t(tag))
          .join(", "),
        price: formatInr(item.price),
      })
    : "";

  return (
    <Modal visible={item != null} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismiss} onPress={onClose} accessibilityLabel={t("close")} />
        {item ? (
          <View style={styles.sheet}>
            <ScrollView contentContainerStyle={styles.content} bounces={false}>
              <View style={styles.photoWrap}>
                {failed ? (
                  <View style={styles.fallback}>
                    <Text style={styles.fallbackText}>{t(item.category)}</Text>
                  </View>
                ) : (
                  <Image
                    source={{ uri: item.photoUri }}
                    style={styles.photo}
                    resizeMode="cover"
                    onError={() => setFailed(true)}
                  />
                )}
              </View>
              <Text style={styles.price}>{formatInr(item.price)}</Text>
              <Text style={styles.category}>{t(item.category)}</Text>
              <View style={styles.tags}>
                {sortTags(item.tags).map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{t(tag)}</Text>
                  </View>
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                testID="detail-call"
                style={({ pressed }) => [styles.callButton, pressed && styles.pressedDark]}
                onPress={() => void open(callUrl())}
              >
                <Text style={styles.actionText}>{t("callShop", { phone: SHOP_PHONE })}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                testID="detail-whatsapp"
                style={({ pressed }) => [styles.whatsappButton, pressed && styles.pressed]}
                onPress={() => void open(whatsappUrl(message))}
              >
                <Text style={styles.actionText}>{t("whatsappAboutItem")}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" testID="detail-close" onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeText}>{t("close")}</Text>
              </Pressable>
            </ScrollView>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(31,26,23,0.45)",
    justifyContent: "flex-end",
  },
  dismiss: {
    flex: 1,
  },
  sheet: {
    maxHeight: "92%",
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 10,
  },
  photoWrap: {
    height: 320,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors.surfaceAlt,
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 18,
  },
  price: {
    color: colors.accent,
    fontSize: 28,
    fontWeight: "800",
  },
  category: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    color: colors.textSecondary,
    fontWeight: "600",
    fontSize: 12,
  },
  callButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  whatsappButton: {
    backgroundColor: colors.whatsapp,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    color: colors.textOnPrimary,
    fontWeight: "700",
    fontSize: 15,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  closeButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    color: colors.textSecondary,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.88,
  },
  pressedDark: {
    backgroundColor: colors.primaryDark,
  },
});
