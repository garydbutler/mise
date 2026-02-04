import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../constants/theme';

export default function RecipeDetailScreen() {
  const params = useLocalSearchParams();
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [isFavorite, setIsFavorite] = useState(false);
  const [servings, setServings] = useState(4);

  // Parse recipe from params or use demo
  const recipe = params.recipe ? JSON.parse(params.recipe) : {
    title: 'Chicken Stir-Fry with Broccoli',
    description: 'Quick and flavorful Asian-inspired stir-fry using your freshest ingredients',
    cookTime: 20,
    difficulty: 'easy',
    servings: 4,
    matchScore: 95,
    wasteScore: 88,
    tags: ['asian', 'quick', 'high-protein', 'stir-fry'],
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
  };

  const toggleStep = (index) => {
    const newSet = new Set(completedSteps);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setCompletedSteps(newSet);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this recipe: ${recipe.title}\n\nFound on Mise - AI Kitchen Assistant`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const progress = recipe.instructions.length > 0
    ? Math.round((completedSteps.size / recipe.instructions.length) * 100)
    : 0;

  const getDifficultyInfo = (difficulty) => {
    switch (difficulty) {
      case 'easy': return { color: Colors.success, icon: 'leaf', label: 'Easy' };
      case 'medium': return { color: Colors.warning, icon: 'flame', label: 'Medium' };
      case 'hard': return { color: Colors.error, icon: 'trophy', label: 'Advanced' };
      default: return { color: Colors.textTertiary, icon: 'help', label: difficulty };
    }
  };

  const difficultyInfo = getDifficultyInfo(recipe.difficulty);
  const inPantryCount = recipe.ingredients.filter(i => i.inPantry).length;
  const totalIngredients = recipe.ingredients.length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.heroIconContainer}>
            <Ionicons name="restaurant" size={48} color={Colors.primary} />
          </View>
          <Text style={styles.title}>{recipe.title}</Text>
          <Text style={styles.description}>{recipe.description}</Text>

          {/* Meta Row */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={18} color={Colors.primary} />
              <Text style={styles.metaValue}>{recipe.cookTime} min</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Ionicons name={difficultyInfo.icon} size={18} color={difficultyInfo.color} />
              <Text style={[styles.metaValue, { color: difficultyInfo.color }]}>{difficultyInfo.label}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Ionicons name="people-outline" size={18} color={Colors.primary} />
              <Text style={styles.metaValue}>{servings} servings</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionButton, isFavorite && styles.actionButtonActive]}
              onPress={() => setIsFavorite(!isFavorite)}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavorite ? Colors.error : Colors.textSecondary}
              />
              <Text style={styles.actionButtonText}>Favorite</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
              <Ionicons name="share-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="calendar-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.actionButtonText}>Plan</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Score Badges */}
        <View style={styles.scoreRow}>
          <View style={[styles.scoreBadge, { backgroundColor: Colors.primaryFaded }]}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
            <View>
              <Text style={[styles.scoreValue, { color: Colors.primary }]}>{recipe.matchScore}% Match</Text>
              <Text style={styles.scoreLabel}>{inPantryCount}/{totalIngredients} ingredients in pantry</Text>
            </View>
          </View>
          {recipe.wasteScore > 70 && (
            <View style={[styles.scoreBadge, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="leaf" size={18} color={Colors.secondary} />
              <View>
                <Text style={[styles.scoreValue, { color: Colors.secondary }]}>Waste Reducer</Text>
                <Text style={styles.scoreLabel}>Uses soon-to-expire ingredients</Text>
              </View>
            </View>
          )}
        </View>

        {/* Servings Adjuster */}
        <View style={styles.servingsRow}>
          <Text style={styles.sectionTitle}>Servings</Text>
          <View style={styles.servingsControl}>
            <TouchableOpacity
              style={styles.servingButton}
              onPress={() => setServings(Math.max(1, servings - 1))}
            >
              <Ionicons name="remove" size={18} color={Colors.primary} />
            </TouchableOpacity>
            <Text style={styles.servingsValue}>{servings}</Text>
            <TouchableOpacity
              style={styles.servingButton}
              onPress={() => setServings(Math.min(12, servings + 1))}
            >
              <Ionicons name="add" size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {recipe.ingredients.map((ing, index) => (
            <View key={index} style={styles.ingredientRow}>
              <View style={[styles.pantryIndicator, { backgroundColor: ing.inPantry ? Colors.success : Colors.textTertiary }]}>
                <Ionicons
                  name={ing.inPantry ? 'checkmark' : 'cart'}
                  size={12}
                  color="#FFF"
                />
              </View>
              <Text style={styles.ingredientAmount}>
                {ing.amount} {ing.unit}
              </Text>
              <Text style={[styles.ingredientName, !ing.inPantry && styles.ingredientMissing]}>
                {ing.name}
              </Text>
              {!ing.inPantry && (
                <TouchableOpacity style={styles.addToListButton}>
                  <Text style={styles.addToListText}>+ List</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Instructions with Progress */}
        <View style={styles.section}>
          <View style={styles.instructionsHeader}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            <View style={styles.progressBadge}>
              <Text style={styles.progressText}>{progress}%</Text>
            </View>
          </View>
          
          {/* Progress bar */}
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>

          {recipe.instructions.map((step, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.stepRow, completedSteps.has(index) && styles.stepRowCompleted]}
              onPress={() => toggleStep(index)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.stepCheckbox,
                completedSteps.has(index) && styles.stepCheckboxChecked,
              ]}>
                {completedSteps.has(index) && (
                  <Ionicons name="checkmark" size={14} color="#FFF" />
                )}
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepNumber}>Step {index + 1}</Text>
                <Text style={[styles.stepText, completedSteps.has(index) && styles.stepTextCompleted]}>
                  {step}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.tagRow}>
            {recipe.tags.map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Start Cooking CTA */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity style={styles.ctaButton} activeOpacity={0.8}>
            <Ionicons name="restaurant" size={22} color="#FFF" />
            <Text style={styles.ctaText}>
              {progress > 0 && progress < 100 ? 'Continue Cooking' : progress === 100 ? 'Done! Mark as Cooked' : 'Start Cooking'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  hero: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  heroIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    width: '100%',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
  },
  metaDivider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.border,
  },
  metaValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    gap: 6,
    ...Shadows.sm,
  },
  actionButtonActive: {
    backgroundColor: '#FFEBEE',
  },
  actionButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  scoreRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  scoreValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  scoreLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  servingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  servingsControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  servingButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  servingsValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    minWidth: 30,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  pantryIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ingredientAmount: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    width: 70,
  },
  ingredientName: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  ingredientMissing: {
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  addToListButton: {
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  addToListText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  instructionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  progressBadge: {
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  progressText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E8F5E9',
    borderRadius: 2,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  stepRowCompleted: {
    backgroundColor: Colors.primaryFaded,
    opacity: 0.8,
  },
  stepCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  stepCheckboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepContent: {
    flex: 1,
  },
  stepNumber: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  stepText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  stepTextCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tag: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  ctaContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: BorderRadius.round,
    gap: Spacing.sm,
    ...Shadows.lg,
  },
  ctaText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
});
