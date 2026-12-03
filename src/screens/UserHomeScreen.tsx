import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { ClothingCard } from "../components/ClothingCard";
import { ItemDetailModal } from "../components/ItemDetailModal";
import { ShopInfoCard } from "../components/ShopInfoCard";
import { StorePhotoCarousel } from "../components/StorePhotoCarousel";
import { STORE_PHOTOS } from "../config/storePhotos";
import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";
import { CATEGORY_IDS, TAG_IDS, type CategoryId, type ClothingItem, type TagId } from "../types/models";

export function UserHomeScreen() {
  const { t, catalog, session, previewCustomer, setPreviewCustomer } = useApp();
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [tag, setTag] = useState<TagId | "all">("all");
  const [selected, setSelected] = useState<ClothingItem | null>(null);

  const items = useMemo(
    () =>
      catalog.filter((item) => {
        if (category !== "all" && item.category !== category) {
          return false;
        }
        if (tag !== "all" && !item.tags.includes(tag)) {
          return false;
        }
        return true;
      }),
    [catalog, category, tag],
  );

  const greeting =
    session?.role === "user"
      ? t("greeting", { name: session.name })
      : session?.role === "anonymous"
        ? t("guestGreeting")
        : t("adminLabel");

  return (
    <View style={styles.screen}>
      {previewCustomer ? (
        <Pressable
          accessibilityRole="button"
          testID="back-to-admin"
          onPress={() => setPreviewCustomer(false)}
          style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
        >
          <Text style={styles.bannerText}>{t("previewBanner")}</Text>
          <Text style={styles.bannerAction}>{t("backToAdmin")}</Text>
        </Pressable>
      ) : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={styles.greeting}>{greeting}</Text>
            <ShopInfoCard />
            <StorePhotoCarousel photos={STORE_PHOTOS} />
            <Text style={styles.section}>{t("latestClothes")}</Text>
            <Text style={styles.filterLabel}>{t("category")}</Text>
            <View style={styles.chips}>
              <FilterChip label={t("all")} selected={category === "all"} onPress={() => setCategory("all")} testID="filter-all" />
              {CATEGORY_IDS.map((id) => (
                <FilterChip
                  key={id}
                  label={t(id)}
                  selected={category === id}
                  onPress={() => setCategory(id)}
                  testID={`filter-${id}`}
                />
              ))}
            </View>
            <Text style={styles.filterLabel}>{t("tags")}</Text>
            <View style={styles.chips}>
              <FilterChip label={t("allTags")} selected={tag === "all"} onPress={() => setTag("all")} testID="filter-all-tags" />
              {TAG_IDS.map((id) => (
                <FilterChip
                  key={id}
                  label={t(id)}
                  selected={tag === id}
                  onPress={() => setTag(id)}
                  testID={`filter-tag-${id}`}
                />
              ))}
            </View>
            <Text style={styles.count}>{t("itemCount", { count: String(items.length) })}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>{t("noItems")}</Text>}
        renderItem={({ item }) => (
          <ClothingCard item={item} onPress={setSelected} />
        )}
      />
      <ItemDetailModal item={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
  testID,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      testID={testID}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  banner: {
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 2,
  },
  bannerText: {
    color: colors.textPrimary,
    fontSize: 13,
  },
  bannerAction: {
    color: colors.primary,
    fontWeight: "800",
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  columns: {
    gap: 12,
    justifyContent: "flex-start",
  },
  headerBlock: {
    gap: 8,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  section: {
    marginTop: 8,
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
  },
  filterLabel: {
    marginTop: 4,
    color: colors.textSecondary,
    fontWeight: "700",
    fontSize: 13,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: 13,
  },
  chipTextSelected: {
    color: colors.textOnPrimary,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  empty: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 24,
  },
  pressed: {
    opacity: 0.9,
  },
});
