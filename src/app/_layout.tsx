import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { NutriLogo } from "@/components/NutriLogo";
import { Colors } from "@/constants/theme";
import { getDatabase } from "@/database/client";

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];

  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getDatabase()
      .then(() => {
        if (mounted) {
          setDbReady(true);
          SplashScreen.hideAsync().catch(() => {});
        }
      })
      .catch((err) => {
        if (mounted) {
          setDbError(
            err instanceof Error
              ? err.message
              : "Database initialization failed",
          );
          SplashScreen.hideAsync().catch(() => {});
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (dbError) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.danger }]}>
          Unable to open NutriTrack database
        </Text>
        <Text style={[styles.errorSub, { color: colors.textSecondary }]}>
          {dbError}
        </Text>
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <NutriLogo size={76} showWordmark={false} />
        <ActivityIndicator
          size="small"
          color={colors.primary}
          style={{ marginTop: 18 }}
        />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
          <StatusBar style={isDark ? "light" : "dark"} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.card },
              headerTintColor: colors.text,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="log-food"
              options={{
                presentation: "modal",
                title: "Add Food",
              }}
            />
            <Stack.Screen
              name="edit-meal"
              options={{
                presentation: "modal",
                title: "Edit Logged Food",
              }}
            />
            <Stack.Screen
              name="custom-food"
              options={{
                presentation: "modal",
                title: "Create Custom Food",
              }}
            />
          </Stack>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  errorSub: {
    fontSize: 13,
    textAlign: "center",
  },
});
