import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database helpers
export const db = {
  // Pantry Items
  async getPantryItems(userId) {
    const { data, error } = await supabase
      .from('pantry_items')
      .select('*')
      .eq('user_id', userId)
      .order('expiration_date', { ascending: true });
    if (error) throw error;
    return data;
  },

  async addPantryItem(item) {
    const { data, error } = await supabase
      .from('pantry_items')
      .insert(item)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updatePantryItem(id, updates) {
    const { data, error } = await supabase
      .from('pantry_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deletePantryItem(id) {
    const { error } = await supabase
      .from('pantry_items')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Recipes
  async getRecipes(userId) {
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async saveRecipe(recipe) {
    const { data, error } = await supabase
      .from('recipes')
      .insert(recipe)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async toggleFavoriteRecipe(id, isFavorite) {
    const { data, error } = await supabase
      .from('recipes')
      .update({ is_favorite: isFavorite })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Meal Plans
  async getMealPlans(userId, startDate, endDate) {
    const { data, error } = await supabase
      .from('meal_plans')
      .select('*, recipe:recipes(*)')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });
    if (error) throw error;
    return data;
  },

  async addMealPlan(plan) {
    const { data, error } = await supabase
      .from('meal_plans')
      .insert(plan)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Scan History
  async addScanHistory(scan) {
    const { data, error } = await supabase
      .from('scan_history')
      .insert(scan)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getScanHistory(userId) {
    const { data, error } = await supabase
      .from('scan_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
    if (error) throw error;
    return data;
  },

  // User Preferences
  async getUserPreferences(userId) {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (error) return null; // Might not exist yet
    return data;
  },

  async upsertUserPreferences(prefs) {
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(prefs)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Grocery Lists
  async getGroceryList(userId) {
    const { data, error } = await supabase
      .from('grocery_lists')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();
    if (error) return null;
    return data;
  },

  async upsertGroceryList(list) {
    const { data, error } = await supabase
      .from('grocery_lists')
      .upsert(list)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Waste Tracking
  async logWaste(wasteItem) {
    const { data, error } = await supabase
      .from('waste_log')
      .insert(wasteItem)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getWasteStats(userId, startDate) {
    const { data, error } = await supabase
      .from('waste_log')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', startDate);
    if (error) throw error;
    return data;
  },
};
