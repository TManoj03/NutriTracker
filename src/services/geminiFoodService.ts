import { z } from 'zod';

const aiFoodResponseSchema = z.object({
  name: z.string().min(1),
  regionalName: z.string().optional().default(''),
  category: z.enum([
    'south_indian',
    'rice_grains',
    'vegetables',
    'fruits',
    'meat_chicken',
    'eggs',
    'dairy',
    'nuts_seeds',
    'snacks',
    'beverages',
  ]),
  preparationState: z.enum(['cooked', 'raw', 'ready_to_eat']),
  isVegetarian: z.boolean(),
  isEstimated: z.boolean().default(true),
  caloriesPer100g: z.coerce.number().min(0).max(950),
  proteinPer100g: z.coerce.number().min(0).max(100),
  carbsPer100g: z.coerce.number().min(0).max(100),
  fatPer100g: z.coerce.number().min(0).max(100),
  fiberPer100g: z.coerce.number().min(0).max(100).default(0),
  suggestedPortionGrams: z.coerce.number().positive().max(3000),
  servingLabel: z.string().min(1),
  confidenceNote: z.string().optional().default(''),
});

export type AIFoodSuggestion = z.infer<typeof aiFoodResponseSchema>;
export type GeminiFoodSuggestion = AIFoodSuggestion;

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

// Prioritized free models (high-accuracy 70B/27B first, then OpenRouter auto free router)
const FREE_MODELS = [
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemma-3-27b-it:free',
  'openrouter/free',
];

async function requestOpenRouterModel(
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://nutritrack.app',
      'X-Title': 'NutriTrack',
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      messages: [
        {
          role: 'system',
          content:
            'You are a clinical nutritionist using USDA FoodData Central and ICMR-NIN Indian Food Composition Tables. Reply ONLY with a valid JSON object.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    let message = `OpenRouter request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as {
        error?: { message?: string };
      };
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  const data = (await response.json()) as {
    choices?: {
      message?: {
        content?: string;
      };
    }[];
  };

  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('Empty response from model');
  }
  return rawText;
}

export async function estimateFoodWithAI(
  query: string
): Promise<AIFoodSuggestion> {
  const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'OpenRouter API key not found. Add EXPO_PUBLIC_OPENROUTER_API_KEY to .env and restart Expo.'
    );
  }

  const trimmed = query.trim();
  if (trimmed.length < 2) {
    throw new Error('Please enter a food or dish name (e.g., "2 Ragi Idli").');
  }

  const prompt = `Analyze this food entry using accurate USDA FoodData Central / ICMR-NIN values:
"${trimmed}"

CRITICAL RULES:
1. All nutrition numbers (caloriesPer100g, proteinPer100g, carbsPer100g, fatPer100g, fiberPer100g) MUST be normalized PER 100 GRAMS of the edible food (never per total meal weight, never inflated).
2. Be realistic and accurate:
   - Fresh fruits/vegetables (e.g., papaya, muskmelon, watermelon) are ~25-55 kcal/100g, ~0.4-1.0g protein/100g, ~0.1-0.3g fat/100g.
   - Cooked grains/idli/rice are ~120-140 kcal/100g.
   - Mixed restaurant dishes include realistic oil/ghee, not exaggerated numbers.
3. Verify Atwater math: caloriesPer100g MUST closely match (4 * proteinPer100g + 4 * carbsPer100g + 9 * fatPer100g).
4. Set "suggestedPortionGrams" to the exact total gram weight described by the user (if user wrote "150 grams", set 150).

Return ONLY a valid JSON object with these exact keys (no markdown fences, no extra text):
{
  "name": "<Clean English dish name>",
  "regionalName": "<Common Indian/regional name or empty string>",
  "category": "<one of: south_indian, rice_grains, vegetables, fruits, meat_chicken, eggs, dairy, nuts_seeds, snacks, beverages>",
  "preparationState": "<one of: cooked, raw, ready_to_eat>",
  "isVegetarian": <true or false>,
  "isEstimated": <true or false>,
  "caloriesPer100g": <number>,
  "proteinPer100g": <number>,
  "carbsPer100g": <number>,
  "fatPer100g": <number>,
  "fiberPer100g": <number>,
  "suggestedPortionGrams": <number>,
  "servingLabel": "<e.g., 1 bowl (150g)>",
  "confidenceNote": "<Brief 1-sentence note explaining the per-100g values>"
}`;

  let lastError: Error | null = null;

  for (const model of FREE_MODELS) {
    try {
      const rawText = await requestOpenRouterModel(apiKey, model, prompt);
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Could not find JSON in AI response');
      }
      const parsed = aiFoodResponseSchema.parse(JSON.parse(jsonMatch[0]));
      return parsed;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error('All free AI models failed. Please try again.');
}

export const estimateFoodWithGemini = estimateFoodWithAI;
