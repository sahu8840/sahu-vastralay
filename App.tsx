import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { HeaderBar } from "./src/components/HeaderBar";
import { AppProvider, useApp } from "./src/context/AppContext";
import { AdminDashboardScreen } from "./src/screens/AdminDashboardScreen";
import { EntryScreen } from "./src/screens/EntryScreen";
import { UserHomeScreen } from "./src/screens/UserHomeScreen";
import { SHOP_NAME } from "./src/config/shopConfig";
import { colors } from "./src/theme/colors";

function Root() {
  const { ready, session, previewCustomer, t } = useApp();

  if (!ready) {
    return (
      <View style={styles.loading}>
        <StatusBar style="dark" />
        <Text style={styles.loadingTitle}>{SHOP_NAME}</Text>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.loadingText}>{t("loading")}</Text>
      </View>
    );
  }

  let screen = <EntryScreen />;
  if (session?.role === "admin" && !previewCustomer) {
    screen = <AdminDashboardScreen />;
  } else if (session) {
    screen = <UserHomeScreen />;
  }

  return (
    <View style={styles.frame}>
      <StatusBar style="light" />
      <SafeAreaView edges={["top"]} style={styles.headerSafe}>
        <HeaderBar />
      </SafeAreaView>
      <SafeAreaView edges={["bottom"]} style={styles.body}>
        {screen}
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <View style={styles.outer}>
          <Root />
        </View>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
  },
  frame: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    backgroundColor: colors.background,
  },
  headerSafe: {
    backgroundColor: colors.primary,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingTitle: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: "800",
  },
  loadingText: {
    color: colors.textSecondary,
  },
});
