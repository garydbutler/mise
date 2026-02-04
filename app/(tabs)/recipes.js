import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { COOKING_TIMES } from '../../constants/categories';
import useStore from '../../stores/useStore';
import { generateRecipeSuggestions } from '../../lib/ai';

export default function RecipesScreen() {
  const [activeTime, setActiveTime] = useState('easy');
  const [activeTab, setActiveTab] = useState('suggestions'); // suggestions | favorites | history
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [expandedRecipe, setExpandedRecipe] = useState(null);

  const pantryItems = useStore((s) => s.pantryItems);
  const preferences = useStore((s) => s.preferences);

  useEffect(() => {
    loadRecipes();
  }, [activeTime]);

  const loadRecipes = async () => {
    setLoading(true);
    try {
      const results = await generateRecipeSuggestions(pantryItems, preferences, activeTime);
      setRecipes(results);
    } catch (error) {
      console.error('Failed to load recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return Colors.success;
      case 'medium': return Colors.warning;
      case 'hard': return Colors.error;
      default: return Colors.textTertiary;
    }
  };

  const renderRecipeCard = (recipe, index) => {
    const isExpanded = expandedRecipe === index;

    return (
      <TouchableOpacity
        key={index}
        style={styles.recipeCard}
        activeOpacity={0.8}
        onPress={() => setExpandedRecipe(isExpanded ? null : index)}
      >
        {/* Header */}
        <View style={styles.recipeHeader}>
          <View style={styles.recipeTitleRow}>
            <View style={styles.recipeScores}>
              <View style={[styles.scoreBadge, { backgroundColor: Colors.primaryFaded }]}>
                <Ionicons name="checkmark-circle" size={12} color={Colors.primary} />
                <Text style={[styles.scoreText, { color: Colors.primary }]}>{recipe.matchScore}%</Text>
              </View>
              {recipe.wasteScore > 70 && (
                <View style={[styles.scoreBadge, { backgroundColor: '#FFF3E0' }]}>
                  <Ionicons name="leaf" size={12} color={Colors.secondary} />
                  <Text style={[styles.scoreText, { color: Colors.secondary }]}>Saves waste</Text>
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.favoriteButton}>
              <Ionicons name="heart-outline" size={22} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.recipeTitle}>{recipe.title}</Text>
          <Text style={styles.recipeDescription}>{recipe.description}</Text>

          {/* Meta info */}
          <View style={styles.recipeMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{recipe.cookTime} min</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="people-outline" size={14} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{recipe.servings} servings</Text>
            </View>
            <View style={[styles.difficultyBadge, { backgroundColor: `${getDifficultyColor(recipe.difficulty)}15` }]}>
              <Text style={[styles.difficultyText, { color: getDifficultyColor(recipe.difficulty) }]}>
                {recipe.difficulty}
              </Text>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.tagRow}>
            {recipe.tags.slice(0, 4).map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Expanded Content */}
        {isExpanded && (
          <View style={styles.expandedContent}>
            {/* Ingredients */}
            <View style={styles.ingredientsSection}>
              <Text style={styles.sectionLabel}>Ingredients</Text>
              {recipe.ingredients.map((ing, i) => (
                <View key={i} style={styles.ingredientRow}>
                  <Ionicons
                    name={ing.inPantry ? 'checkmark-circle' : 'add-circle-outline'}
                    size={18}
                    color={ing.inPantry ? Colors.success : Colors.textTertiary}
                  />
                  <Text style={[styles.ingredientText, !ing.inPantry && styles.ingredientMissing]}>
                    {ing.amount} {ing.unit} {ing.name}
                  </Text>
                  {!ing.inPantry && (
                    <View style={styles.needBadge}>
                      <Text style={styles.needBadgeText}>Need</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>

            {/* Instructions */}
            <View style={styles.instructionsSection}>
              <Text style={styles.sectionLabel}>Instructions</Text>
              {recipe.instructions.map((step, i) => (
                <View key={i} style={styles.instructionRow}>
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepCircleText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{step}</Text>
                </View>
              ))}
            </View>

            {/* Action buttons */}
            <View style={styles.recipeActions}>
              <TouchableOpacity style={styles.cookButton}>
                <Ionicons name="restaurant" size={18} color="#FFF" />
                <Text style={styles.cookButtonText}>Start Cooking</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.planButton}>
                <Ionicons name="calendar" size={18} color={Colors.primary} />
                <Text style={styles.planButtonText}>Add to Plan</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Expand indicator */}
        <View style={styles.expandIndicator}>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={Colors.textTertiary}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recipes</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={loadRecipes}>
          <Ionicons name="refresh" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {[
          { id: 'suggestions', label: 'For You', icon: 'sparkles' },
          { id: 'favorites', label: 'Favorites', icon: 'heart' },
          { id: 'history', label: 'History', icon: 'time' },
        ].map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Ionicons
              name={tab.icon}
              size={16}
              color={activeTab === tab.id ? Colors.primary : Colors.textTertiary}
            />
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Cooking Time Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.timeFilters}
      >
        {COOKING_TIMES.map(time => (
          <TouchableOpacity
            key={time.id}
            style={[styles.timeChip, activeTime === time.id && styles.timeChipActive]}
            onPress={() => setActiveTime(time.id)}
          >
            <Ionicons
              name={time.icon}
              size={14}
              color={activeTime === time.id ? '#FFF' : Colors.textSecondary}
            />
            <Text style={[styles.timeChipText, activeTime === time.id && styles.timeChipTextActive]}>
              {time.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Pantry Match Info */}
      <View style={styles.pantryInfo}>
        <Ionicons name="information-circle" size={16} color={Colors.primary} />
        <Text style={styles.pantryInfoText}>
          Recipes matched against {pantryItems.length} pantry items
        </Text>
      </View>

      {/* Recipe List */}
      <ScrollView
        style={styles.recipeList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Finding recipes for you...</Text>
          </View>
        ) : recipes.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="restaurant-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No recipes found</Text>
            <Text style={styles.emptySubtitle}>Add items to your pantry to get suggestions</Text>
          </View>
        ) : (
          recipes.map((recipe, index) => renderRecipeCard(recipe, index))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    gap: 6,
  },
  tabActive: {
    backgroundColor: Colors.primaryFaded,
  },
  tabText: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  timeFilters: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  timeChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeChipText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  timeChipTextActive: {
    color: '#FFF',
  },
  pantryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    gap: 6,
  },
  pantryInfoText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  recipeList: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  recipeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  recipeHeader: {
    padding: Spacing.md,
  },
  recipeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  recipeScores: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
    gap: 4,
  },
  scoreText: {
    fontSize: 11,
    fontWeight: FontWeight.semibold,
  },
  favoriteButton: {
    padding: Spacing.xs,
  },
  recipeTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 4,
  },
  recipeDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  recipeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  difficultyText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    textTransform: 'capitalize',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  tagText: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  expandedContent: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.md,
  },
  ingredientsSection: {
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: Spacing.sm,
  },
  ingredientText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  ingredientMissing: {
    color: Colors.textTertiary,
  },
  needBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  needBadgeText: {
    fontSize: 10,
    color: Colors.warning,
    fontWeight: FontWeight.semibold,
  },
  instructionsSection: {
    marginBottom: Spacing.md,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    gap: Spacing.md,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  instructionText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  recipeActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  cookButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  cookButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  planButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryFaded,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  planButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  expandIndicator: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
});
