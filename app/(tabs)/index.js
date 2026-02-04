import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Dimensions, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import useStore from '../../stores/useStore';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const pantryItems = useStore((s) => s.pantryItems);
  const getExpiringItems = useStore((s) => s.getExpiringItems);
  const wasteScore = useStore((s) => s.wasteScore);
  const weeklyWasteSaved = useStore((s) => s.weeklyWasteSaved);
  const suggestedRecipes = useStore((s) => s.suggestedRecipes);

  const expiringItems = getExpiringItems();
  const totalItems = pantryItems.length;
  const criticalCount = pantryItems.filter(i => i.expirationStatus === 'critical').length;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Get time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Meal suggestion based on time
  const getMealSuggestion = () => {
    const hour = new Date().getHours();
    if (hour < 11) return { meal: 'breakfast', icon: 'sunny', label: 'Breakfast Ideas' };
    if (hour < 15) return { meal: 'lunch', icon: 'partly-sunny', label: 'Lunch Ideas' };
    if (hour < 20) return { meal: 'dinner', icon: 'moon', label: 'Dinner Ideas' };
    return { meal: 'snack', icon: 'cafe', label: 'Late Night Snack' };
  };

  const mealSuggestion = getMealSuggestion();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.tagline}>What should we make today?</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => router.push('/profile')}
          >
            <Ionicons name="notifications-outline" size={24} color={Colors.text} />
            {criticalCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{criticalCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Quick Action Card */}
        <TouchableOpacity
          style={styles.heroCard}
          activeOpacity={0.9}
          onPress={() => router.push('/(tabs)/scan')}
        >
          <View style={styles.heroGradient}>
            <View style={styles.heroContent}>
              <View style={styles.heroIconContainer}>
                <Ionicons name="camera" size={32} color="#FFF" />
              </View>
              <View style={styles.heroTextContainer}>
                <Text style={styles.heroTitle}>Scan Your Kitchen</Text>
                <Text style={styles.heroSubtitle}>
                  Snap a photo of your fridge or pantry to instantly identify ingredients
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.7)" />
          </View>
        </TouchableOpacity>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: Colors.primaryFaded }]}>
            <Text style={[styles.statNumber, { color: Colors.primary }]}>{totalItems}</Text>
            <Text style={styles.statLabel}>Items in{'\n'}Pantry</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: criticalCount > 0 ? '#FFF3E0' : Colors.primaryFaded }]}>
            <Text style={[styles.statNumber, { color: criticalCount > 0 ? Colors.warning : Colors.primary }]}>
              {criticalCount}
            </Text>
            <Text style={styles.statLabel}>Expiring{'\n'}Soon</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
            <Text style={[styles.statNumber, { color: Colors.info }]}>{wasteScore}</Text>
            <Text style={styles.statLabel}>Waste{'\n'}Score</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
            <Text style={[styles.statNumber, { color: Colors.success }]}>${weeklyWasteSaved}</Text>
            <Text style={styles.statLabel}>Saved{'\n'}This Week</Text>
          </View>
        </View>

        {/* Expiring Soon Alert */}
        {expiringItems.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="alert-circle" size={20} color={Colors.warning} />
                <Text style={styles.sectionTitle}>Use It or Lose It</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/pantry')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: Spacing.md }}>
              {expiringItems.slice(0, 5).map((item) => (
                <View key={item.id} style={styles.expiringCard}>
                  <View style={[styles.expiringBadge, { backgroundColor: item.daysUntilExpiry <= 1 ? Colors.error : Colors.warning }]}>
                    <Text style={styles.expiringBadgeText}>
                      {item.daysUntilExpiry <= 0 ? 'TODAY' : `${item.daysUntilExpiry}d`}
                    </Text>
                  </View>
                  <Text style={styles.expiringName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.expiringQty}>{item.quantity} {item.unit}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Quick Meal Suggestion */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name={mealSuggestion.icon} size={20} color={Colors.secondary} />
              <Text style={styles.sectionTitle}>{mealSuggestion.label}</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/recipes')}>
              <Text style={styles.seeAll}>More Recipes</Text>
            </TouchableOpacity>
          </View>
          
          {/* Quick Recipe Cards */}
          <View style={styles.recipeRow}>
            <TouchableOpacity style={styles.quickRecipeCard} activeOpacity={0.8}>
              <View style={[styles.recipeIconBg, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="flash" size={24} color={Colors.secondary} />
              </View>
              <Text style={styles.quickRecipeTitle}>Quick Stir-Fry</Text>
              <Text style={styles.quickRecipeTime}>20 min</Text>
              <View style={styles.matchBadge}>
                <Text style={styles.matchBadgeText}>95% match</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickRecipeCard} activeOpacity={0.8}>
              <View style={[styles.recipeIconBg, { backgroundColor: Colors.primaryFaded }]}>
                <Ionicons name="leaf" size={24} color={Colors.primary} />
              </View>
              <Text style={styles.quickRecipeTitle}>Rice Casserole</Text>
              <Text style={styles.quickRecipeTime}>45 min</Text>
              <View style={styles.matchBadge}>
                <Text style={styles.matchBadgeText}>82% match</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickRecipeCard} activeOpacity={0.8}>
              <View style={[styles.recipeIconBg, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="restaurant" size={24} color={Colors.info} />
              </View>
              <Text style={styles.quickRecipeTitle}>Stuffed Peppers</Text>
              <Text style={styles.quickRecipeTime}>50 min</Text>
              <View style={styles.matchBadge}>
                <Text style={styles.matchBadgeText}>78% match</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Waste Score Progress */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="trophy" size={20} color={Colors.accent} />
              <Text style={styles.sectionTitle}>Your Waste Score</Text>
            </View>
          </View>
          <View style={styles.wasteScoreCard}>
            <View style={styles.wasteScoreContent}>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreNumber}>{wasteScore}</Text>
                <Text style={styles.scoreLabel}>/ 100</Text>
              </View>
              <View style={styles.scoreDetails}>
                <Text style={styles.scoreDetailTitle}>Great job!</Text>
                <Text style={styles.scoreDetailText}>
                  You've saved ${weeklyWasteSaved} this week by using ingredients before they expired.
                </Text>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${wasteScore}%` }]} />
                </View>
              </View>
            </View>
            <View style={styles.wasteStats}>
              <View style={styles.wasteStat}>
                <Text style={styles.wasteStatValue}>12</Text>
                <Text style={styles.wasteStatLabel}>Items Used</Text>
              </View>
              <View style={styles.wasteStatDivider} />
              <View style={styles.wasteStat}>
                <Text style={styles.wasteStatValue}>1</Text>
                <Text style={styles.wasteStatLabel}>Items Wasted</Text>
              </View>
              <View style={styles.wasteStatDivider} />
              <View style={styles.wasteStat}>
                <Text style={[styles.wasteStatValue, { color: Colors.success }]}>92%</Text>
                <Text style={styles.wasteStatLabel}>Efficiency</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Tip of the Day */}
        <View style={[styles.section, { marginBottom: 40 }]}>
          <View style={styles.tipCard}>
            <Ionicons name="bulb" size={24} color={Colors.accentDark} />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Tip of the Day</Text>
              <Text style={styles.tipText}>
                Store herbs in a glass of water in the fridge - they'll stay fresh 2-3x longer than in the bag!
              </Text>
            </View>
          </View>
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  greeting: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.sm,
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadgeText: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  heroCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  heroGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  heroContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  heroTextContainer: {
    flex: 1,
  },
  heroTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  seeAll: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  expiringCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginLeft: Spacing.lg,
    width: 120,
    alignItems: 'center',
    ...Shadows.sm,
  },
  expiringBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
    marginBottom: Spacing.sm,
  },
  expiringBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  expiringName: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 2,
  },
  expiringQty: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  recipeRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  quickRecipeCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  recipeIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  quickRecipeTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 2,
  },
  quickRecipeTime: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.sm,
  },
  matchBadge: {
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  matchBadgeText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  wasteScoreCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    ...Shadows.sm,
  },
  wasteScoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  scoreNumber: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  scoreLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: -4,
  },
  scoreDetails: {
    flex: 1,
  },
  scoreDetailTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 4,
  },
  scoreDetailText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E8F5E9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  wasteStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  wasteStat: {
    flex: 1,
    alignItems: 'center',
  },
  wasteStatDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  wasteStatValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 2,
  },
  wasteStatLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF8E1',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginHorizontal: Spacing.lg,
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.accentDark,
    marginBottom: 4,
  },
  tipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
