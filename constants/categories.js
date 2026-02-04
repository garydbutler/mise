import { Colors } from './theme';

export const FOOD_CATEGORIES = [
  { id: 'produce', label: 'Produce', icon: 'leaf', color: Colors.produce, emoji: '🥬' },
  { id: 'dairy', label: 'Dairy & Eggs', icon: 'water', color: Colors.dairy, emoji: '🥛' },
  { id: 'protein', label: 'Meat & Protein', icon: 'nutrition', color: Colors.protein, emoji: '🥩' },
  { id: 'grains', label: 'Grains & Bread', icon: 'grid', color: Colors.grains, emoji: '🍞' },
  { id: 'frozen', label: 'Frozen', icon: 'snow', color: Colors.frozen, emoji: '🧊' },
  { id: 'condiments', label: 'Condiments', icon: 'flask', color: Colors.condiments, emoji: '🫙' },
  { id: 'beverages', label: 'Beverages', icon: 'cafe', color: Colors.beverages, emoji: '☕' },
  { id: 'snacks', label: 'Snacks', icon: 'pizza', color: Colors.snacks, emoji: '🍿' },
];

export const MEAL_TYPES = [
  { id: 'breakfast', label: 'Breakfast', icon: 'sunny', emoji: '🌅' },
  { id: 'lunch', label: 'Lunch', icon: 'partly-sunny', emoji: '☀️' },
  { id: 'dinner', label: 'Dinner', icon: 'moon', emoji: '🌙' },
  { id: 'snack', label: 'Snack', icon: 'cafe', emoji: '🍎' },
];

export const COOKING_TIMES = [
  { id: 'quick', label: 'Quick (< 15 min)', maxMinutes: 15, icon: 'flash' },
  { id: 'easy', label: 'Easy (15-30 min)', maxMinutes: 30, icon: 'time' },
  { id: 'medium', label: 'Medium (30-60 min)', maxMinutes: 60, icon: 'timer' },
  { id: 'project', label: 'Weekend Project (1+ hr)', maxMinutes: 999, icon: 'restaurant' },
];

export const DIETARY_OPTIONS = [
  { id: 'none', label: 'No Restrictions' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'gluten_free', label: 'Gluten-Free' },
  { id: 'dairy_free', label: 'Dairy-Free' },
  { id: 'keto', label: 'Keto' },
  { id: 'paleo', label: 'Paleo' },
  { id: 'low_carb', label: 'Low Carb' },
  { id: 'halal', label: 'Halal' },
  { id: 'kosher', label: 'Kosher' },
];

export const COMMON_ALLERGENS = [
  { id: 'peanuts', label: 'Peanuts' },
  { id: 'tree_nuts', label: 'Tree Nuts' },
  { id: 'milk', label: 'Milk' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'wheat', label: 'Wheat' },
  { id: 'soy', label: 'Soy' },
  { id: 'fish', label: 'Fish' },
  { id: 'shellfish', label: 'Shellfish' },
  { id: 'sesame', label: 'Sesame' },
];

export const UNITS = [
  'each', 'lb', 'oz', 'kg', 'g',
  'gallon', 'quart', 'pint', 'cup', 'fl oz',
  'liter', 'ml', 'bunch', 'bag', 'box',
  'can', 'jar', 'bottle', 'package', 'slice',
];

export const DEFAULT_SHELF_LIFE = {
  produce: 7,
  dairy: 10,
  protein: 5,
  grains: 30,
  frozen: 180,
  condiments: 90,
  beverages: 30,
  snacks: 60,
};
