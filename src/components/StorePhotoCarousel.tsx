import { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from "react-native";
import type { ImageSourcePropType } from "react-native";

import { colors } from "../theme/colors";

const screenWidth = Dimensions.get("window").width;

export interface StorePhoto {
  uri: ImageSourcePropType;
  label?: string;
}

interface StorePhotoCarouselProps {
  photos: StorePhoto[];
  height?: number;
}

export function StorePhotoCarousel({ photos, height = 210 }: StorePhotoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (photos.length === 0) return null;

  function onMomentumScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const itemWidth = screenWidth - 32;
    setActiveIndex(Math.round(event.nativeEvent.contentOffset.x / itemWidth));
  }

  function renderPhoto({ item, index }: ListRenderItemInfo<StorePhoto>) {
    return (
      <View style={[styles.slide, { width: screenWidth - 32, height }]}>
        <Image source={item.uri} style={styles.image} resizeMode="cover" />
        <View style={styles.shade} />
        {item.label ? (
          <View style={styles.labelWrap}>
            <Text style={styles.label}>{item.label}</Text>
          </View>
        ) : null}
        {photos.length > 1 ? <Text style={styles.counter}>{index + 1}/{photos.length}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={photos}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={screenWidth - 32}
        decelerationRate="fast"
        keyExtractor={(_, index) => `store-photo-${index}`}
        renderItem={renderPhoto}
        onMomentumScrollEnd={onMomentumScrollEnd}
        contentContainerStyle={styles.list}
      />
      {photos.length > 1 ? (
        <View style={styles.dots}>
          {photos.map((_, index) => (
            <View
              key={`store-dot-${index}`}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 12 },
  list: { paddingHorizontal: 16 },
  slide: { borderRadius: 22, overflow: "hidden", backgroundColor: colors.surfaceAlt },
  image: { width: "100%", height: "100%" },
  shade: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(31,26,23,0.10)" },
  labelWrap: { position: "absolute", left: 14, bottom: 14, backgroundColor: "rgba(31,26,23,0.78)", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  label: { color: colors.textOnPrimary, fontWeight: "700", fontSize: 12 },
  counter: { position: "absolute", right: 12, top: 12, color: colors.textOnPrimary, backgroundColor: "rgba(31,26,23,0.72)", borderRadius: 999, overflow: "hidden", paddingHorizontal: 9, paddingVertical: 5, fontWeight: "700", fontSize: 11 },
  dots: { height: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { width: 18, backgroundColor: colors.primary },
});
