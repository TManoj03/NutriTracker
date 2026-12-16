import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { AlertCircle, Search, Sparkles, Star, X } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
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

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { EmptyState, ErrorState } from "@/components/StateViews";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useLogFoodMutation } from "@/hooks/useDailyDiary";
import {
  useFoodCatalog,
  useToggleFavoriteFoodMutation,
} from "@/hooks/useFoodCatalog";
import { LogMealFormValues, logMealSchema } from "@/schemas/forms";
import { calculateNutritionFromGrams } from "@/services/nutritionCalculator";
import { useAppStore } from "@/store/useAppStore";
import {
  FoodCategory,
  FoodItem,
  MealType,
  QuantityUnit,
} from "@/types/nutrition";
import {
  FOOD_CATEGORY_LABELS,
  FOOD_CATEGORY_ORDER,
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  PREPARATION_STATE_LABELS,
} from "@/utils/format";

type FilterTab = "all" | "favorites" | FoodCategory;

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "favorites", label: "Favorites" },
  ...FOOD_CATEGORY_ORDER.map((key) => ({
    key,
    label: FOOD_CATEGORY_LABELS[key],
  })),
];

const QUICK_SERVINGS = [0.5, 1, 1.5, 2];
const QUICK_GRAMS = [50, 100, 150, 200];

interface FoodLoggerViewProps {
  initialMealType?: MealType;
  onLogged?: () => void;
}

export function FoodLoggerView({
  initialMealType,
  onLogged,
}: FoodLoggerViewProps) {
  const colors = useTheme();
  const { selectedDate, activeMealType, setActiveMealType } = useAppStore();

  const resolvedMeal: MealType =
    initialMealType && MEAL_TYPE_ORDER.includes(initialMealType)
      ? initialMealType
      : activeMealType;

  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<FilterTab>("all");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  const {
    data: foods = [],
    isLoading,
    isError,
    refetch,
  } = useFoodCatalog(searchQuery, category);
  const logFood = useLogFoodMutation();
  const toggleFav = useToggleFavoriteFoodMutation();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LogMealFormValues>({
    resolver: zodResolver(logMealSchema) as never,
    defaultValues: {
      quantity: 1,
      quantityUnit: "serving",
      mealType: resolvedMeal,
    },
  });

  const currentQty = Number(watch("quantity")) || 0;
  const currentUnit = watch("quantityUnit");
  const currentMealType = watch("mealType");

  const handleSelectFood = (food: FoodItem) => {
    Keyboard.dismiss();
    setSelectedFood(food);
    setValue("quantityUnit", "serving");
    setValue("quantity", 1);
  };

  const handleUnitSwitch = (unit: QuantityUnit) => {
    if (!selectedFood || unit === currentUnit) return;
    setValue("quantityUnit", unit);
    setValue("quantity", unit === "grams" ? selectedFood.servingGrams : 1);
  };

  const onConfirmLog = async (values: LogMealFormValues) => {
    if (!selectedFood) return;
    setActiveMealType(values.mealType);
    await logFood.mutateAsync({
      date: selectedDate,
      mealType: values.mealType,
      food: selectedFood,
      quantity: values.quantity,
      quantityUnit: values.quantityUnit,
    });
    setSelectedFood(null);
    if (onLogged) {
      onLogged();
    } else {
      Alert.alert(
        "Food Logged",
        `${selectedFood.name} added to ${MEAL_TYPE_LABELS[values.mealType]}.`,
      );
    }
  };

  const previewGrams = selectedFood
    ? currentUnit === "grams"
      ? Math.max(0, currentQty)
      : Math.max(0, currentQty) * selectedFood.servingGrams
    : 0;

  const previewMacros = selectedFood
    ? calculateNutritionFromGrams(selectedFood, previewGrams)
    : null;

  if (isError) {
    return (
      <ErrorState
        message="Could not load food catalog."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topControls}>
        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Search size={17} color={colors.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search Idli, Rice, Biryani, Chicken..."
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.text }]}
              autoCorrect={false}
              accessibilityLabel="Search foods"
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <X size={16} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
          <Button
            label="AI Add"
            size="sm"
            variant="secondary"
            icon={<Sparkles size={15} color={colors.primary} />}
            onPress={() =>
              router.push({
                pathname: "/custom-food",
                params: searchQuery.trim()
                  ? { initialQuery: searchQuery.trim() }
                  : undefined,
              })
            }
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.mealTabs}
        >
          {MEAL_TYPE_ORDER.map((meal) => {
            const active = currentMealType === meal;
            return (
              <Pressable
                key={meal}
                onPress={() => setValue("mealType", meal)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.mealChip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.mealChipText,
                    {
                      color: active ? colors.primaryText : colors.textSecondary,
                    },
                  ]}
                >
                  {MEAL_TYPE_LABELS[meal]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabs}
        >
          {FILTER_TABS.map((tab) => {
            const active = category === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setCategory(tab.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? colors.primarySoft
                      : colors.backgroundElement,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={foods}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <EmptyState
              title="No matching foods found"
              description={
                searchQuery.trim()
                  ? `Let Gemini AI estimate "${searchQuery.trim()}" and save it to your database.`
                  : "Try another search term or let Gemini AI add a dish for you."
              }
              actionLabel="Add with Gemini AI"
              onAction={() =>
                router.push({
                  pathname: "/custom-food",
                  params: searchQuery.trim()
                    ? { initialQuery: searchQuery.trim() }
                    : undefined,
                })
              }
            />
          }
          renderItem={({ item }) => {
            const isSelected = selectedFood?.id === item.id;
            const servingMacros = calculateNutritionFromGrams(
              item,
              item.servingGrams,
            );
            return (
              <Pressable
                onPress={() => handleSelectFood(item)}
                accessibilityRole="button"
                accessibilityLabel={`Select ${item.name}`}
              >
                <Card
                  style={[
                    styles.foodCard,
                    isSelected && {
                      borderColor: colors.primary,
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  <View style={styles.foodRow}>
                    <View style={styles.foodInfo}>
                      <View style={styles.foodTitleRow}>
                        <View
                          style={[
                            styles.vegDot,
                            {
                              borderColor: item.isVegetarian
                                ? colors.success
                                : colors.danger,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.vegInner,
                              {
                                backgroundColor: item.isVegetarian
                                  ? colors.success
                                  : colors.danger,
                              },
                            ]}
                          />
                        </View>
                        <Text style={[styles.foodName, { color: colors.text }]}>
                          {item.name}
                        </Text>
                      </View>
                      {item.regionalName ? (
                        <Text
                          style={[
                            styles.regional,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {item.regionalName}
                        </Text>
                      ) : null}
                      <Text
                        style={[styles.foodMacros, { color: colors.textMuted }]}
                      >
                        {item.servingLabel} • {servingMacros.calories} kcal (
                        {item.caloriesPer100g} kcal/100g)
                      </Text>
                      <Text
                        style={[styles.foodMacros, { color: colors.textMuted }]}
                      >
                        Per 100g: P {item.proteinPer100g}g • C{" "}
                        {item.carbsPer100g}g • F {item.fatPer100g}g
                      </Text>
                    </View>

                    <View style={styles.foodActions}>
                      <Pressable
                        onPress={() =>
                          toggleFav.mutate({
                            id: item.id,
                            isFavorite: !item.isFavorite,
                          })
                        }
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={`Favorite ${item.name}`}
                      >
                        <Star
                          size={18}
                          color={
                            item.isFavorite ? colors.carbs : colors.textMuted
                          }
                          fill={item.isFavorite ? colors.carbs : "transparent"}
                        />
                      </Pressable>
                      <View style={styles.badgesCol}>
                        <Badge
                          label={
                            PREPARATION_STATE_LABELS[item.preparationState]
                          }
                          backgroundColor={colors.backgroundElement}
                          textColor={colors.textSecondary}
                        />
                        {item.isEstimated ? (
                          <Badge
                            label="Est."
                            backgroundColor={colors.carbsSoft}
                            textColor={colors.carbs}
                          />
                        ) : null}
                      </View>
                    </View>
                  </View>
                </Card>
              </Pressable>
            );
          }}
        />
      )}

      <Modal
        visible={Boolean(selectedFood && previewMacros)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedFood(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              Keyboard.dismiss();
              setSelectedFood(null);
            }}
          />
          {selectedFood && previewMacros ? (
            <View
              style={[
                styles.bottomSheet,
                { backgroundColor: colors.card, borderTopColor: colors.border },
              ]}
            >
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.sheetScrollContent}
              >
                <View style={styles.sheetHeader}>
                  <View style={styles.sheetTitleWrap}>
                    <Text
                      numberOfLines={1}
                      style={[styles.sheetTitle, { color: colors.text }]}
                    >
                      {selectedFood.name}
                    </Text>
                    <Text
                      style={[styles.sheetSub, { color: colors.textSecondary }]}
                    >
                      {Math.round(previewGrams)}g • {previewMacros.calories}{" "}
                      kcal (P {previewMacros.protein}g • C {previewMacros.carbs}
                      g • F {previewMacros.fat}g)
                    </Text>
                    {selectedFood.isEstimated ? (
                      <View style={styles.estNotice}>
                        <AlertCircle size={12} color={colors.carbs} />
                        <Text
                          style={[
                            styles.estNoticeText,
                            { color: colors.carbs },
                          ]}
                        >
                          Estimated recipe values — editable after logging
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Pressable onPress={() => setSelectedFood(null)} hitSlop={8}>
                    <X size={20} color={colors.textMuted} />
                  </Pressable>
                </View>

                <View style={styles.unitToggle}>
                  {(["serving", "grams"] as QuantityUnit[]).map((unit) => {
                    const active = currentUnit === unit;
                    return (
                      <Pressable
                        key={unit}
                        onPress={() => handleUnitSwitch(unit)}
                        style={[
                          styles.unitBtn,
                          {
                            backgroundColor: active
                              ? colors.primarySoft
                              : colors.backgroundElement,
                            borderColor: active
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.unitBtnText,
                            {
                              color: active
                                ? colors.primary
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {unit === "serving"
                            ? `Serving (${selectedFood.servingLabel})`
                            : "Grams (g)"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.servingRow}>
                  <View style={styles.quickServings}>
                    {(currentUnit === "grams"
                      ? QUICK_GRAMS
                      : QUICK_SERVINGS
                    ).map((qty) => {
                      const active = currentQty === qty;
                      return (
                        <Pressable
                          key={qty}
                          onPress={() => setValue("quantity", qty)}
                          style={[
                            styles.qtyChip,
                            {
                              backgroundColor: active
                                ? colors.primarySoft
                                : colors.backgroundElement,
                              borderColor: active
                                ? colors.primary
                                : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.qtyText,
                              { color: active ? colors.primary : colors.text },
                            ]}
                          >
                            {currentUnit === "grams" ? `${qty}g` : `${qty}×`}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.customQtyInput}>
                    <Controller
                      control={control}
                      name="quantity"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                          keyboardType="decimal-pad"
                          value={value !== undefined ? String(value) : ""}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={errors.quantity?.message}
                          placeholder={currentUnit === "grams" ? "100" : "1"}
                        />
                      )}
                    />
                  </View>
                </View>

                <Button
                  label={`Add to ${MEAL_TYPE_LABELS[currentMealType]}`}
                  size="lg"
                  onPress={handleSubmit(onConfirmLog)}
                  loading={logFood.isPending}
                />
              </ScrollView>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  topControls: {
    padding: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 10,
  },
  searchRow: {
    flexDirection: "row",
    gap: Spacing.two,
    alignItems: "center",
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  mealTabs: {
    gap: 8,
  },
  mealChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  mealChipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  filterTabs: {
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.three,
    paddingTop: 4,
    gap: 10,
    paddingBottom: 24,
  },
  foodCard: {
    paddingVertical: 12,
  },
  foodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  foodInfo: {
    flex: 1,
    gap: 3,
  },
  foodTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  vegDot: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  vegInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  foodName: {
    fontSize: 15,
    fontWeight: "700",
    flexShrink: 1,
  },
  regional: {
    fontSize: 12,
    fontWeight: "500",
  },
  foodMacros: {
    fontSize: 12,
  },
  foodActions: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8,
  },
  badgesCol: {
    alignItems: "flex-end",
    gap: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  bottomSheet: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },
  sheetScrollContent: {
    padding: Spacing.three,
    paddingBottom: 28,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  sheetTitleWrap: {
    flex: 1,
    gap: 2,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  sheetSub: {
    fontSize: 12,
    fontWeight: "600",
  },
  estNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  estNoticeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  unitToggle: {
    flexDirection: "row",
    gap: 8,
  },
  unitBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  unitBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  servingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  quickServings: {
    flexDirection: "row",
    gap: 6,
    flex: 1.9,
  },
  qtyChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  qtyText: {
    fontSize: 12,
    fontWeight: "700",
  },
  customQtyInput: {
    flex: 0.85,
  },
});
