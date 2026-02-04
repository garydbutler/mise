// AI Service — Food recognition & recipe generation
// Uses OpenAI/Claude API for intelligent food analysis

const AI_API_URL = process.env.EXPO_PUBLIC_AI_API_URL || 'https://api.openai.com/v1';
const AI_API_KEY = process.env.EXPO_PUBLIC_AI_API_KEY || '';

/**
 * Analyze a food photo to identify ingredients
 * @param {string} base64Image - Base64 encoded image
 * @returns {Promise<Array>} Detected food items with confidence scores
 */
export async function identifyFoodItems(base64Image) {
  try {
    const response = await fetch(`${AI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a food identification expert. Analyze the image and identify all visible food items.
For each item, provide:
- name: Common name of the food item
- category: One of [produce, dairy, protein, grains, frozen, condiments, beverages, snacks]
- quantity: Estimated quantity (number)
- unit: Unit of measurement (each, lb, oz, etc.)
- estimatedShelfLife: Days until expiration from today
- confidence: 0-1 confidence score

Return ONLY a JSON array of items. No markdown, no explanation.`,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Identify all food items in this image.' },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}` } },
            ],
          },
        ],
        max_tokens: 2000,
        temperature: 0.3,
      }),
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Food identification error:', error);
    // Return mock data for demo
    return getMockScanResults();
  }
}

/**
 * Generate recipe suggestions based on available ingredients
 * @param {Array} ingredients - Available pantry items
 * @param {Object} preferences - User dietary preferences
 * @param {string} cookingTime - quick|easy|medium|project
 * @returns {Promise<Array>} Recipe suggestions
 */
export async function generateRecipeSuggestions(ingredients, preferences = {}, cookingTime = 'easy') {
  const timeMap = { quick: '15 minutes', easy: '30 minutes', medium: '1 hour', project: '2+ hours' };

  try {
    const response = await fetch(`${AI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a creative chef AI. Generate recipe suggestions based on available ingredients.
Prioritize ingredients that expire soonest. Be creative but practical.

For each recipe, provide:
- title: Recipe name
- description: One-line description
- cookTime: Minutes to prepare
- difficulty: easy|medium|hard
- servings: Number of servings
- ingredients: Array of {name, amount, unit, inPantry: boolean}
- instructions: Array of step strings
- tags: Array of relevant tags
- matchScore: 0-100 how well it matches available ingredients
- wasteScore: 0-100 how much it helps reduce waste (higher = uses more expiring items)

Return ONLY a JSON array of 5 recipes. No markdown, no explanation.`,
          },
          {
            role: 'user',
            content: `Available ingredients: ${JSON.stringify(ingredients.map(i => ({
              name: i.name,
              category: i.category,
              quantity: i.quantity,
              unit: i.unit,
              daysUntilExpiry: i.daysUntilExpiry,
            })))}

Dietary preferences: ${JSON.stringify(preferences)}
Max cooking time: ${timeMap[cookingTime]}
Family size: ${preferences.familySize || 2}`,
          },
        ],
        max_tokens: 4000,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Recipe generation error:', error);
    return getMockRecipes();
  }
}

/**
 * Generate a weekly meal plan based on pantry and preferences
 */
export async function generateMealPlan(ingredients, preferences = {}) {
  try {
    const response = await fetch(`${AI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a meal planning AI. Create a 7-day meal plan that minimizes waste and maximizes nutrition.
Use the available ingredients first, then suggest minimal additional purchases.

Return JSON with:
- days: Array of 7 objects, each with:
  - date: Day name
  - meals: {breakfast: {title, cookTime}, lunch: {title, cookTime}, dinner: {title, cookTime}}
- groceryNeeded: Array of items that need to be purchased
- estimatedWasteSaved: Dollar amount of food waste prevented

Return ONLY JSON. No markdown.`,
          },
          {
            role: 'user',
            content: `Pantry: ${JSON.stringify(ingredients.map(i => i.name))}
Preferences: ${JSON.stringify(preferences)}`,
          },
        ],
        max_tokens: 4000,
        temperature: 0.6,
      }),
    });

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('Meal plan error:', error);
    return getMockMealPlan();
  }
}

// ===== Mock Data for Demo =====

function getMockScanResults() {
  return [
    { name: 'Chicken Breast', category: 'protein', quantity: 2, unit: 'lb', estimatedShelfLife: 3, confidence: 0.95 },
    { name: 'Broccoli', category: 'produce', quantity: 1, unit: 'bunch', estimatedShelfLife: 5, confidence: 0.92 },
    { name: 'Cheddar Cheese', category: 'dairy', quantity: 8, unit: 'oz', estimatedShelfLife: 14, confidence: 0.88 },
    { name: 'Rice', category: 'grains', quantity: 2, unit: 'lb', estimatedShelfLife: 365, confidence: 0.90 },
    { name: 'Bell Pepper', category: 'produce', quantity: 3, unit: 'each', estimatedShelfLife: 7, confidence: 0.87 },
    { name: 'Soy Sauce', category: 'condiments', quantity: 1, unit: 'bottle', estimatedShelfLife: 180, confidence: 0.85 },
  ];
}

function getMockRecipes() {
  return [
    {
      title: 'Chicken Stir-Fry with Broccoli',
      description: 'Quick and flavorful Asian-inspired stir-fry using your freshest ingredients',
      cookTime: 20,
      difficulty: 'easy',
      servings: 4,
      ingredients: [
        { name: 'Chicken Breast', amount: '1', unit: 'lb', inPantry: true },
        { name: 'Broccoli', amount: '1', unit: 'bunch', inPantry: true },
        { name: 'Bell Pepper', amount: '2', unit: 'each', inPantry: true },
        { name: 'Rice', amount: '1', unit: 'cup', inPantry: true },
        { name: 'Soy Sauce', amount: '3', unit: 'tbsp', inPantry: true },
        { name: 'Garlic', amount: '3', unit: 'cloves', inPantry: false },
      ],
      instructions: [
        'Cook rice according to package directions.',
        'Slice chicken breast into thin strips, season with salt and pepper.',
        'Heat oil in a large skillet or wok over high heat.',
        'Sear chicken strips for 3-4 minutes until golden. Remove and set aside.',
        'Add broccoli florets and sliced bell peppers to the pan.',
        'Stir-fry vegetables for 3 minutes until crisp-tender.',
        'Return chicken to pan, add soy sauce and minced garlic.',
        'Toss everything together for 1 minute. Serve over rice.',
      ],
      tags: ['asian', 'quick', 'high-protein', 'stir-fry'],
      matchScore: 95,
      wasteScore: 88,
    },
    {
      title: 'Cheesy Chicken & Rice Casserole',
      description: 'Comfort food classic that uses up your chicken and cheese',
      cookTime: 45,
      difficulty: 'easy',
      servings: 6,
      ingredients: [
        { name: 'Chicken Breast', amount: '1', unit: 'lb', inPantry: true },
        { name: 'Rice', amount: '1.5', unit: 'cups', inPantry: true },
        { name: 'Cheddar Cheese', amount: '6', unit: 'oz', inPantry: true },
        { name: 'Broccoli', amount: '1', unit: 'cup', inPantry: true },
        { name: 'Cream of Mushroom Soup', amount: '1', unit: 'can', inPantry: false },
      ],
      instructions: [
        'Preheat oven to 375F.',
        'Cook rice until slightly underdone (about 15 minutes).',
        'Dice chicken into bite-sized pieces and season.',
        'Mix chicken, rice, broccoli, soup, and half the cheese in a baking dish.',
        'Top with remaining cheese.',
        'Bake for 25-30 minutes until bubbly and golden.',
        'Let rest 5 minutes before serving.',
      ],
      tags: ['comfort-food', 'casserole', 'family-friendly'],
      matchScore: 82,
      wasteScore: 75,
    },
    {
      title: 'Stuffed Bell Peppers',
      description: 'Colorful peppers filled with a savory chicken and rice mixture',
      cookTime: 50,
      difficulty: 'medium',
      servings: 3,
      ingredients: [
        { name: 'Bell Pepper', amount: '3', unit: 'each', inPantry: true },
        { name: 'Chicken Breast', amount: '0.5', unit: 'lb', inPantry: true },
        { name: 'Rice', amount: '1', unit: 'cup', inPantry: true },
        { name: 'Cheddar Cheese', amount: '4', unit: 'oz', inPantry: true },
        { name: 'Tomato Sauce', amount: '1', unit: 'cup', inPantry: false },
      ],
      instructions: [
        'Preheat oven to 375F.',
        'Cut tops off bell peppers and remove seeds.',
        'Cook rice and dice chicken.',
        'Brown chicken in a skillet.',
        'Mix chicken, rice, half the cheese, and tomato sauce.',
        'Stuff peppers with the mixture.',
        'Place in baking dish, top with remaining cheese.',
        'Bake 25-30 minutes until peppers are tender.',
      ],
      tags: ['healthy', 'colorful', 'meal-prep'],
      matchScore: 78,
      wasteScore: 82,
    },
    {
      title: 'Quick Chicken Quesadillas',
      description: 'Crispy tortillas with melted cheese and seasoned chicken',
      cookTime: 15,
      difficulty: 'easy',
      servings: 4,
      ingredients: [
        { name: 'Chicken Breast', amount: '0.5', unit: 'lb', inPantry: true },
        { name: 'Cheddar Cheese', amount: '4', unit: 'oz', inPantry: true },
        { name: 'Bell Pepper', amount: '1', unit: 'each', inPantry: true },
        { name: 'Flour Tortillas', amount: '4', unit: 'each', inPantry: false },
        { name: 'Sour Cream', amount: '0.25', unit: 'cup', inPantry: false },
      ],
      instructions: [
        'Dice and cook chicken with seasoning.',
        'Slice bell pepper into thin strips.',
        'Place tortilla in a hot skillet.',
        'Add cheese, chicken, and peppers to one half.',
        'Fold and cook 2-3 minutes per side until golden.',
        'Slice into wedges and serve with sour cream.',
      ],
      tags: ['quick', 'kid-friendly', 'mexican'],
      matchScore: 70,
      wasteScore: 65,
    },
    {
      title: 'Broccoli Cheddar Rice Bowl',
      description: 'Simple, satisfying bowl with a creamy cheese sauce',
      cookTime: 20,
      difficulty: 'easy',
      servings: 2,
      ingredients: [
        { name: 'Rice', amount: '1', unit: 'cup', inPantry: true },
        { name: 'Broccoli', amount: '1', unit: 'bunch', inPantry: true },
        { name: 'Cheddar Cheese', amount: '4', unit: 'oz', inPantry: true },
        { name: 'Butter', amount: '2', unit: 'tbsp', inPantry: false },
        { name: 'Milk', amount: '0.25', unit: 'cup', inPantry: false },
      ],
      instructions: [
        'Cook rice according to package directions.',
        'Steam broccoli until bright green and tender.',
        'Melt butter in a saucepan, add milk.',
        'Stir in shredded cheddar until smooth sauce forms.',
        'Serve rice topped with broccoli and cheese sauce.',
        'Season with salt, pepper, and a dash of garlic powder.',
      ],
      tags: ['vegetarian', 'quick', 'comfort-food', 'budget'],
      matchScore: 75,
      wasteScore: 70,
    },
  ];
}

function getMockMealPlan() {
  return {
    days: [
      { date: 'Monday', meals: { breakfast: { title: 'Overnight Oats', cookTime: 5 }, lunch: { title: 'Chicken Rice Bowl', cookTime: 15 }, dinner: { title: 'Chicken Stir-Fry', cookTime: 20 } } },
      { date: 'Tuesday', meals: { breakfast: { title: 'Scrambled Eggs & Toast', cookTime: 10 }, lunch: { title: 'Leftover Stir-Fry', cookTime: 5 }, dinner: { title: 'Stuffed Bell Peppers', cookTime: 50 } } },
      { date: 'Wednesday', meals: { breakfast: { title: 'Yogurt & Granola', cookTime: 3 }, lunch: { title: 'Broccoli Cheddar Soup', cookTime: 25 }, dinner: { title: 'Cheesy Rice Casserole', cookTime: 45 } } },
      { date: 'Thursday', meals: { breakfast: { title: 'Avocado Toast', cookTime: 5 }, lunch: { title: 'Leftover Casserole', cookTime: 5 }, dinner: { title: 'Quick Quesadillas', cookTime: 15 } } },
      { date: 'Friday', meals: { breakfast: { title: 'Smoothie Bowl', cookTime: 5 }, lunch: { title: 'Caesar Salad', cookTime: 10 }, dinner: { title: 'Pasta Primavera', cookTime: 25 } } },
      { date: 'Saturday', meals: { breakfast: { title: 'Pancakes', cookTime: 20 }, lunch: { title: 'BLT Sandwich', cookTime: 10 }, dinner: { title: 'Homemade Pizza', cookTime: 40 } } },
      { date: 'Sunday', meals: { breakfast: { title: 'Eggs Benedict', cookTime: 30 }, lunch: { title: 'Leftover Pizza', cookTime: 5 }, dinner: { title: 'Roast Chicken Dinner', cookTime: 90 } } },
    ],
    groceryNeeded: ['Oats', 'Yogurt', 'Avocado', 'Pasta', 'Pizza Dough', 'Eggs'],
    estimatedWasteSaved: '$22.50',
  };
}

export default {
  identifyFoodItems,
  generateRecipeSuggestions,
  generateMealPlan,
};
