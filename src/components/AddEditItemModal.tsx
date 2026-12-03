import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useApp } from "../context/AppContext";
import { colors } from "../theme/colors";
import { CATEGORY_IDS, TAG_IDS, type CategoryId, type ClothingItem, type TagId } from "../types/models";

interface AddEditItemModalProps {
  visible: boolean;
  item: ClothingItem | null;
  onClose: () => void;
}

export function AddEditItemModal({ visible, item, onClose }: AddEditItemModalProps) {
  const { t, addItem, updateItem } = useApp();
  const [photoUri, setPhotoUri] = useState("");
  const [priceText, setPriceText] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [tags, setTags] = useState<TagId[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }
    setPhotoUri(item?.photoUri ?? "");
    setPriceText(item ? String(item.price) : "");
    setCategory(item?.category ?? null);
    setTags(item?.tags ?? []);
    setSaving(false);
  }, [visible, item]);

  function toggleTag(tag: TagId) {
    setTags((current) => (current.includes(tag) ? current.filter((value) => value !== tag) : [...current, tag]));
  }

  async function pickFromGallery() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t("permissionTitle"), t("galleryPermissionBody"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function takePhoto() {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t("permissionTitle"), t("cameraPermissionBody"));
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert(t("permissionTitle"), t("cameraPermissionBody"));
    }
  }

  async function save() {
    if (!photoUri) {
      Alert.alert(t("photoRequired"));
      return;
    }
    const price = Number(priceText);
    if (!Number.isFinite(price) || price <= 0) {
      Alert.alert(t("priceRequired"));
      return;
    }
    if (!category) {
      Alert.alert(t("categoryRequired"));
      return;
    }
    if (tags.length === 0) {
      Alert.alert(t("tagsRequired"));
      return;
    }
    setSaving(true);
    try {
      if (item) {
        await updateItem({
          ...item,
          photoUri,
          price,
          category,
          tags,
        });
      } else {
        await addItem({ photoUri, price, category, tags });
      }
      onClose();
    } catch {
      Alert.alert(t("saveFailed"));
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <View style={styles.topBar}>
          <Text style={styles.title}>{item ? t("editItem") : t("addItem")}</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8} testID="editor-close">
            <Text style={styles.close}>{t("close")}</Text>
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          <Text style={styles.label}>{t("photo")}</Text>
          <View style={styles.photoWrap}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
            ) : (
              <Text style={styles.photoHint}>{t("photo")}</Text>
            )}
          </View>
          <View style={styles.photoActions}>
            <Pressable
              accessibilityRole="button"
              testID="pick-gallery"
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              onPress={() => void pickFromGallery()}
            >
              <Text style={styles.secondaryText}>{photoUri ? t("changePhoto") : t("chooseGallery")}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              testID="pick-camera"
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              onPress={() => void takePhoto()}
            >
              <Text style={styles.secondaryText}>{t("takePhoto")}</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>{t("priceLabel")}</Text>
          <TextInput
            testID="price-input"
            value={priceText}
            onChangeText={(value) => setPriceText(value.replace(/[^\d]/g, "").slice(0, 7))}
            placeholder={t("pricePlaceholder")}
            placeholderTextColor={colors.textSecondary}
            keyboardType="number-pad"
            style={styles.input}
          />

          <Text style={styles.label}>{t("category")}</Text>
          <View style={styles.chips}>
            {CATEGORY_IDS.map((id) => {
              const selected = category === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  testID={`edit-category-${id}`}
                  onPress={() => setCategory(id)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{t(id)}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>{t("tags")}</Text>
          <View style={styles.chips}>
            {TAG_IDS.map((id) => {
              const selected = tags.includes(id);
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  testID={`edit-tag-${id}`}
                  onPress={() => toggleTag(id)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{t(id)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.helper}>{t("customerWillSee")}</Text>
          <Pressable
            accessibilityRole="button"
            testID="publish-item"
            disabled={saving}
            onPress={() => void save()}
            style={({ pressed }) => [styles.publish, pressed && styles.pressedDark, saving && styles.disabled]}
          >
            <Text style={styles.publishText}>{item ? t("update") : t("publish")}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: colors.textOnPrimary,
    fontSize: 20,
    fontWeight: "700",
    flex: 1,
  },
  close: {
    color: colors.accent,
    fontWeight: "700",
  },
  content: {
    padding: 16,
    gap: 8,
    paddingBottom: 32,
  },
  label: {
    marginTop: 8,
    color: colors.textPrimary,
    fontWeight: "700",
  },
  photoWrap: {
    height: 220,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoHint: {
    color: colors.textSecondary,
  },
  photoActions: {
    flexDirection: "row",
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  secondaryText: {
    color: colors.primary,
    fontWeight: "700",
    textAlign: "center",
    fontSize: 13,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
    color: colors.textPrimary,
    fontSize: 16,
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
  helper: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  publish: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  publishText: {
    color: colors.textOnPrimary,
    fontWeight: "700",
    fontSize: 16,
  },
  pressed: {
    opacity: 0.9,
  },
  pressedDark: {
    backgroundColor: colors.primaryDark,
  },
  disabled: {
    opacity: 0.6,
  },
});
