import { useState } from "react";
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { AddEditItemModal } from "../components/AddEditItemModal";
import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";
import { formatInr, sortTags, type ClothingItem } from "../types/models";

export function AdminDashboardScreen() {
  const { t, catalog, deleteItem, resetCatalog, setPreviewCustomer, logout } = useApp();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ClothingItem | null>(null);

  function openAdd() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit(item: ClothingItem) {
    setEditing(item);
    setEditorOpen(true);
  }

  function confirmDelete(item: ClothingItem) {
    Alert.alert(t("deleteTitle"), t("deleteBody"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () => void deleteItem(item.id),
      },
    ]);
  }

  function confirmReset() {
    Alert.alert(t("resetTitle"), t("resetBody"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("restore"), style: "destructive", onPress: () => void resetCatalog() },
    ]);
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={catalog}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{t("adminPanel")}</Text>
            <Text style={styles.count}>{t("itemCount", { count: String(catalog.length) })}</Text>
            <Pressable
              accessibilityRole="button"
              testID="add-item"
              onPress={openAdd}
              style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed]}
            >
              <Text style={styles.primaryText}>{t("addItem")}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              testID="preview-customer"
              onPress={() => setPreviewCustomer(true)}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryText}>{t("previewCustomer")}</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>{t("emptyAdmin")}</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.photoUri }} style={styles.thumb} />
            <View style={styles.meta}>
              <Text style={styles.price}>{formatInr(item.price)}</Text>
              <Text style={styles.category}>{t(item.category)}</Text>
              <Text style={styles.tags} numberOfLines={2}>
                {sortTags(item.tags)
                  .map((tag) => t(tag))
                  .join(" · ")}
              </Text>
              <View style={styles.rowActions}>
                <Pressable
                  accessibilityRole="button"
                  testID={`edit-${item.id}`}
                  onPress={() => openEdit(item)}
                  style={styles.editButton}
                >
                  <Text style={styles.editText}>{t("edit")}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  testID={`delete-${item.id}`}
                  onPress={() => confirmDelete(item)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteText}>{t("delete")}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <Pressable accessibilityRole="button" testID="admin-logout" onPress={() => void logout()} style={styles.dangerButton}>
              <Text style={styles.dangerText}>{t("logout")}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" testID="reset-catalog" onPress={confirmReset} style={styles.textButton}>
              <Text style={styles.dangerText}>{t("resetCatalog")}</Text>
            </Pressable>
          </View>
        }
      />
      <AddEditItemModal visible={editorOpen} item={editing} onClose={() => setEditorOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  list: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  header: {
    gap: 8,
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: "800",
  },
  count: {
    color: colors.textSecondary,
  },
  primary: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 48,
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
    borderRadius: 12,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  secondaryText: {
    color: colors.primary,
    fontWeight: "700",
  },
  empty: {
    color: colors.textSecondary,
    marginVertical: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
  },
  thumb: {
    width: 84,
    height: 112,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  price: {
    color: colors.textPrimary,
    fontWeight: "800",
    fontSize: 16,
  },
  category: {
    color: colors.primary,
    fontWeight: "700",
  },
  tags: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  rowActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  editButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editText: {
    color: colors.textPrimary,
    fontWeight: "700",
  },
  deleteButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  deleteText: {
    color: colors.danger,
    fontWeight: "700",
  },
  footer: {
    marginTop: 8,
    gap: 4,
  },
  dangerButton: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  textButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dangerText: {
    color: colors.danger,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.9,
  },
});
