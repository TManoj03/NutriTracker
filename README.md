<div align="center">
  <img src="./assets/images/nutritrack-logo.png" alt="NutriTrack Logo" width="84" />
  <h1>NutriTrack</h1>
  <p><strong>Modern Indian &amp; South Indian Nutrition, Macro, Water, and Weight Tracker</strong></p>
  <p>Built with React Native, Expo SDK 58, TypeScript, Expo Router, Zustand, TanStack Query, React Hook Form, Zod, and SQLite.</p>
</div>

---

## Screenshots

| Home Dashboard | Food Diary | Add Food &amp; Portion Calc | Progress &amp; Analytics |
| :---: | :---: | :---: | :---: |
| <img src="./docs/screenshots/home.png" alt="Home Dashboard" width="210" /> | <img src="./docs/screenshots/diary.png" alt="Food Diary" width="210" /> | <img src="./docs/screenshots/add-food.png" alt="Add Food" width="210" /> | <img src="./docs/screenshots/progress.png" alt="Progress Analytics" width="210" /> |

---

## Key Features

- **5-Tab Navigation**: **Home**, **Food Diary**, **Add Food**, **Progress**, and **Profile**.
- **Daily Nutrition Dashboard**: Animated circular calorie progress ring (Target, Consumed, Remaining), 3-column macro progress cards (Protein, Carbs, Fat), hydration quick-add (`+200 ml`, `+250 ml`, `+500 ml`), and weight tracking summary.
- **5 Meal Slots**: **Breakfast**, **Morning snacks**, **Lunch**, **Evening snacks**, and **Dinner** — with tap-to-edit macros/grams, delete, and one-tap **Duplicate Meal**.
- **Everyday Indian & South Indian Food Catalog**:
  - 38+ pre-seeded foods across 10 categories (*South Indian foods*, *Rice and grains*, *Vegetables*, *Fruits*, *Meat and chicken*, *Eggs*, *Dairy*, *Nuts and seeds*, *Snacks*, *Beverages*).
  - Explicit **Cooked vs. Raw** nutrition entries and **Est.** badges for mixed dishes (editable anytime).
  - Exact per-100g scaling: `calculatedNutrition = (nutritionPer100g * quantityInGrams) / 100`.
- **Reference-Weight Custom Food Calculator**: Enter nutrition for any pack or bulk weight (`100g`, `250g`, `500g`, `1 kg`) and enter what you ate (e.g., `150g`) to auto-calculate and log immediately.
- **Progress & Weight Analytics**: 7D / 14D calorie intake bar chart, weight trend curve, KPI averages, and validated weight check-ins.
- **Profile & Goal Calculator**: Mifflin-St Jeor BMR/TDEE auto-calculation, Asian-Indian BMI categorization, and customizable daily targets.
- **100% Local Persistence**: All data is stored privately on-device in SQLite (`nutritrack.db`) via `expo-sqlite`.

---

## Tech Stack

- **Framework**: React Native + Expo SDK 58 + TypeScript (strict mode)
- **Navigation**: Expo Router (file-based routing in `src/app/`)
- **State & Data**: Zustand + TanStack Query + `expo-sqlite` (Repository & Service layers)
- **Forms & Validation**: React Hook Form + Zod (`@hookform/resolvers`)
- **UI & Charts**: React Native Reanimated, `react-native-svg`, Lucide React Native

---

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo dev server:

   ```bash
   npx expo start
   ```

3. Run typecheck and lint:

   ```bash
   npx tsc --noEmit
   npx expo lint
   ```
