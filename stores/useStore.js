import { create } from 'zustand';
import { DEFAULT_SHELF_LIFE } from '../constants/categories';

// Calculate days until expiration
const daysUntilExpiry = (expirationDate) => {
  if (!expirationDate) return 999;
  const now = new Date();
  const expiry = new Date(expirationDate);
  return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
};

// Get expiration status
const getExpirationStatus = (daysLeft) => {
  if (daysLeft <= 0) return 'expired';
  if (daysLeft <= 3) return 'critical';
  if (daysLeft <= 7) return 'warning';
  return 'fresh';
};

export const useStore = create((set, get) => ({
  // ===== Auth State =====
  user: null,
  isAuthenticated: false,
  isOnboarded: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setOnboarded: (value) => set({ isOnboarded: value }),
  logout: () => set({ user: null, isAuthenticated: false }),

  // ===== Pantry State =====
  pantryItems: [],
  pantryLoading: false,
  
  setPantryItems: (items) => set({
    pantryItems: items.map(item => ({
      ...item,
      daysUntilExpiry: daysUntilExpiry(item.expiration_date),
      expirationStatus: getExpirationStatus(daysUntilExpiry(item.expiration_date)),
    })),
  }),

  addPantryItem: (item) => set((state) => {
    const enrichedItem = {
      ...item,
      id: item.id || Date.now().toString(),
      added_date: item.added_date || new Date().toISOString(),
      expiration_date: item.expiration_date || new Date(Date.now() + (DEFAULT_SHELF_LIFE[item.category] || 14) * 86400000).toISOString(),
      daysUntilExpiry: daysUntilExpiry(item.expiration_date),
      expirationStatus: getExpirationStatus(daysUntilExpiry(item.expiration_date)),
    };
    return { pantryItems: [...state.pantryItems, enrichedItem] };
  }),

  updatePantryItem: (id, updates) => set((state) => ({
    pantryItems: state.pantryItems.map(item =>
      item.id === id
        ? {
            ...item,
            ...updates,
            daysUntilExpiry: daysUntilExpiry(updates.expiration_date || item.expiration_date),
            expirationStatus: getExpirationStatus(daysUntilExpiry(updates.expiration_date || item.expiration_date)),
          }
        : item
    ),
  })),

  removePantryItem: (id) => set((state) => ({
    pantryItems: state.pantryItems.filter(item => item.id !== id),
  })),

  // Pantry computed values
  getExpiringItems: () => {
    const items = get().pantryItems;
    return items.filter(i => i.daysUntilExpiry <= 3 && i.daysUntilExpiry > 0)
      .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  },

  getExpiredItems: () => {
    return get().pantryItems.filter(i => i.daysUntilExpiry <= 0);
  },

  getPantryByCategory: () => {
    const items = get().pantryItems;
    const grouped = {};
    items.forEach(item => {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    });
    return grouped;
  },

  // ===== Recipes State =====
  recipes: [],
  suggestedRecipes: [],
  recipesLoading: false,

  setRecipes: (recipes) => set({ recipes }),
  setSuggestedRecipes: (recipes) => set({ suggestedRecipes: recipes }),
  setRecipesLoading: (loading) => set({ recipesLoading: loading }),

  toggleFavorite: (recipeId) => set((state) => ({
    recipes: state.recipes.map(r =>
      r.id === recipeId ? { ...r, is_favorite: !r.is_favorite } : r
    ),
    suggestedRecipes: state.suggestedRecipes.map(r =>
      r.id === recipeId ? { ...r, is_favorite: !r.is_favorite } : r
    ),
  })),

  // ===== Meal Plan State =====
  mealPlan: null,
  mealPlanLoading: false,
  setMealPlan: (plan) => set({ mealPlan: plan }),
  setMealPlanLoading: (loading) => set({ mealPlanLoading: loading }),

  // ===== Scan State =====
  scanHistory: [],
  scansThisMonth: 0,
  maxFreeScans: 5,
  addScan: (scan) => set((state) => ({
    scanHistory: [scan, ...state.scanHistory],
    scansThisMonth: state.scansThisMonth + 1,
  })),

  // ===== Grocery List =====
  groceryList: [],
  addGroceryItem: (item) => set((state) => ({
    groceryList: [...state.groceryList, { ...item, id: Date.now().toString(), checked: false }],
  })),
  toggleGroceryItem: (id) => set((state) => ({
    groceryList: state.groceryList.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    ),
  })),
  removeGroceryItem: (id) => set((state) => ({
    groceryList: state.groceryList.filter(item => item.id !== id),
  })),

  // ===== User Preferences =====
  preferences: {
    dietary: [],
    allergies: [],
    familySize: 2,
    cookingSkill: 'intermediate',
    defaultCookingTime: 'easy',
    notifications: true,
    expirationAlerts: true,
  },
  setPreferences: (prefs) => set((state) => ({
    preferences: { ...state.preferences, ...prefs },
  })),

  // ===== Subscription =====
  isPro: false,
  setIsPro: (value) => set({ isPro: value }),

  // ===== Waste Tracking =====
  wasteScore: 85,
  wasteLog: [],
  weeklyWasteSaved: 0,
  setWasteScore: (score) => set({ wasteScore: score }),
  addWasteEntry: (entry) => set((state) => ({
    wasteLog: [entry, ...state.wasteLog],
  })),

  // ===== Loading some demo data =====
  loadDemoData: () => set({
    pantryItems: [
      {
        id: '1', name: 'Chicken Breast', category: 'protein', quantity: 2, unit: 'lb',
        expiration_date: new Date(Date.now() + 3 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 3, expirationStatus: 'critical',
      },
      {
        id: '2', name: 'Broccoli', category: 'produce', quantity: 1, unit: 'bunch',
        expiration_date: new Date(Date.now() + 5 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 5, expirationStatus: 'warning',
      },
      {
        id: '3', name: 'Cheddar Cheese', category: 'dairy', quantity: 8, unit: 'oz',
        expiration_date: new Date(Date.now() + 14 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 14, expirationStatus: 'fresh',
      },
      {
        id: '4', name: 'Rice', category: 'grains', quantity: 2, unit: 'lb',
        expiration_date: new Date(Date.now() + 365 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 365, expirationStatus: 'fresh',
      },
      {
        id: '5', name: 'Bell Peppers', category: 'produce', quantity: 3, unit: 'each',
        expiration_date: new Date(Date.now() + 7 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 7, expirationStatus: 'warning',
      },
      {
        id: '6', name: 'Soy Sauce', category: 'condiments', quantity: 1, unit: 'bottle',
        expiration_date: new Date(Date.now() + 180 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 180, expirationStatus: 'fresh',
      },
      {
        id: '7', name: 'Eggs', category: 'dairy', quantity: 12, unit: 'each',
        expiration_date: new Date(Date.now() + 21 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 21, expirationStatus: 'fresh',
      },
      {
        id: '8', name: 'Spinach', category: 'produce', quantity: 1, unit: 'bag',
        expiration_date: new Date(Date.now() + 2 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 2, expirationStatus: 'critical',
      },
      {
        id: '9', name: 'Greek Yogurt', category: 'dairy', quantity: 2, unit: 'each',
        expiration_date: new Date(Date.now() + 10 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 10, expirationStatus: 'fresh',
      },
      {
        id: '10', name: 'Pasta', category: 'grains', quantity: 1, unit: 'box',
        expiration_date: new Date(Date.now() + 730 * 86400000).toISOString(),
        added_date: new Date().toISOString(),
        daysUntilExpiry: 730, expirationStatus: 'fresh',
      },
    ],
    wasteScore: 85,
    weeklyWasteSaved: 22.50,
    scansThisMonth: 3,
  }),
}));

export default useStore;
