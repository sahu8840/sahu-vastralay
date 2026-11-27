import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";
import { formatInr, sortTags, type ClothingItem } from "../types/models";

interface ClothingCardProps {
  item: ClothingItem;
  onPress: (item: ClothingItem) => void;
}

export function ClothingCard({ item, onPress }: ClothingCardProps) {
  const { t } = useApp();
  const [failed, setFailed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      testID={`item-${item.id}`}
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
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
            accessibilityIgnoresInvertColors
          />
        )}
        {item.tags.includes("new_arrival") ? (
          <View style={styles.ribbon}>
            <Text style={styles.ribbonText}>{t("new_arrival")}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.price}>{formatInr(item.price)}</Text>
      <Text style={styles.category}>{t(item.category)}</Text>
      <View style={styles.tags}>
        {sortTags(item.tags)
          .filter((tag) => tag !== "new_arrival")
          .map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{t(tag)}</Text>
            </View>
          ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: "48%",
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
    marginBottom: 12,
  },
  pressed: {
    opacity: 0.92,
  },
  photoWrap: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: colors.surfaceAlt,
    aspectRatio: 3 / 4,
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  fallbackText: {
    color: colors.primary,
    fontWeight: "700",
    textAlign: "center",
  },
  ribbon: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ribbonText: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: "700",
  },
  price: {
    marginTop: 8,
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  category: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 13,
    marginTop: 2,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 6,
  },
  tag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: "600",
  },
});
