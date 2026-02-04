import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Switch, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { DIETARY_OPTIONS, COMMON_ALLERGENS } from '../../constants/categories';
import useStore from '../../stores/useStore';

export default function ProfileScreen() {
  const preferences = useStore((s) => s.preferences);
  const setPreferences = useStore((s) => s.setPreferences);
  const isPro = useStore((s) => s.isPro);
  const setIsPro = useStore((s) => s.setIsPro);
  const pantryItems = useStore((s) => s.pantryItems);
  const wasteScore = useStore((s) => s.wasteScore);
  const scansThisMonth = useStore((s) => s.scansThisMonth);

  const [showDietary, setShowDietary] = useState(false);
  const [showAllergens, setShowAllergens] = useState(false);

  const toggleDietary = (id) => {
    const current = preferences.dietary || [];
    const updated = current.includes(id)
      ? current.filter(d => d !== id)
      : [...current, id];
    setPreferences({ dietary: updated });
  };

  const toggleAllergen = (id) => {
    const current = preferences.allergies || [];
    const updated = current.includes(id)
      ? current.filter(a => a !== id)
      : [...current, id];
    setPreferences({ allergies: updated });
  };

  const handleUpgrade = () => {
    Alert.alert(
      'Upgrade to Mise Pro',
      'Get unlimited scans, expiration tracking, meal planning, family sharing, and AI chef suggestions for just $5.99/month.',
      [
        { text: 'Not Now', style: 'cancel' },
        { text: 'Start Free Trial', onPress: () => setIsPro(true) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color={Colors.primary} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>Kitchen Chef</Text>
            <View style={styles.planBadge}>
              <Ionicons
                name={isPro ? 'star' : 'star-outline'}
                size={12}
                color={isPro ? Colors.accent : Colors.textTertiary}
              />
              <Text style={[styles.planText, isPro && { color: Colors.accentDark }]}>
                {isPro ? 'Pro Plan' : 'Free Plan'}
              </Text>
            </View>
          </View>
          {!isPro && (
            <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
              <Text style={styles.upgradeButtonText}>Upgrade</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{pantryItems.length}</Text>
            <Text style={styles.statLabel}>Pantry Items</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{wasteScore}</Text>
            <Text style={styles.statLabel}>Waste Score</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{scansThisMonth}</Text>
            <Text style={styles.statLabel}>Scans Used</Text>
          </View>
        </View>

        {/* Pro Upgrade Banner */}
        {!isPro && (
          <TouchableOpacity style={styles.proBanner} onPress={handleUpgrade} activeOpacity={0.9}>
            <View style={styles.proBannerContent}>
              <View style={styles.proIconBg}>
                <Ionicons name="star" size={24} color={Colors.accent} />
              </View>
              <View style={styles.proBannerText}>
                <Text style={styles.proBannerTitle}>Unlock Mise Pro</Text>
                <Text style={styles.proBannerSubtitle}>Unlimited scans, meal planning, family sharing</Text>
              </View>
            </View>
            <View style={styles.proPriceTag}>
              <Text style={styles.proPrice}>$5.99</Text>
              <Text style={styles.proPricePeriod}>/month</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Household Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Household</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="people" size={20} color={Colors.primary} />
              <Text style={styles.settingLabel}>Family Size</Text>
            </View>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => setPreferences({ familySize: Math.max(1, preferences.familySize - 1) })}
              >
                <Ionicons name="remove" size={18} color={Colors.primary} />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{preferences.familySize}</Text>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => setPreferences({ familySize: Math.min(12, preferences.familySize + 1) })}
              >
                <Ionicons name="add" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="fitness" size={20} color={Colors.primary} />
              <Text style={styles.settingLabel}>Cooking Skill</Text>
            </View>
            <View style={styles.skillSelector}>
              {['beginner', 'intermediate', 'advanced'].map(skill => (
                <TouchableOpacity
                  key={skill}
                  style={[styles.skillChip, preferences.cookingSkill === skill && styles.skillChipActive]}
                  onPress={() => setPreferences({ cookingSkill: skill })}
                >
                  <Text style={[styles.skillChipText, preferences.cookingSkill === skill && styles.skillChipTextActive]}>
                    {skill.charAt(0).toUpperCase() + skill.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Dietary Preferences */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setShowDietary(!showDietary)}
          >
            <View style={styles.sectionTitleRow}>
              <Ionicons name="leaf" size={20} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Dietary Preferences</Text>
            </View>
            <View style={styles.sectionRight}>
              {preferences.dietary?.length > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{preferences.dietary.length}</Text>
                </View>
              )}
              <Ionicons name={showDietary ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textTertiary} />
            </View>
          </TouchableOpacity>

          {showDietary && (
            <View style={styles.chipGrid}>
              {DIETARY_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.selectionChip,
                    preferences.dietary?.includes(option.id) && styles.selectionChipActive,
                  ]}
                  onPress={() => toggleDietary(option.id)}
                >
                  {preferences.dietary?.includes(option.id) && (
                    <Ionicons name="checkmark" size={14} color="#FFF" />
                  )}
                  <Text style={[
                    styles.selectionChipText,
                    preferences.dietary?.includes(option.id) && styles.selectionChipTextActive,
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Allergens */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setShowAllergens(!showAllergens)}
          >
            <View style={styles.sectionTitleRow}>
              <Ionicons name="warning" size={20} color={Colors.error} />
              <Text style={styles.sectionTitle}>Allergens</Text>
            </View>
            <View style={styles.sectionRight}>
              {preferences.allergies?.length > 0 && (
                <View style={[styles.countBadge, { backgroundColor: '#FFEBEE' }]}>
                  <Text style={[styles.countBadgeText, { color: Colors.error }]}>{preferences.allergies.length}</Text>
                </View>
              )}
              <Ionicons name={showAllergens ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textTertiary} />
            </View>
          </TouchableOpacity>

          {showAllergens && (
            <View style={styles.chipGrid}>
              {COMMON_ALLERGENS.map(allergen => (
                <TouchableOpacity
                  key={allergen.id}
                  style={[
                    styles.selectionChip,
                    preferences.allergies?.includes(allergen.id) && [styles.selectionChipActive, { backgroundColor: Colors.error }],
                  ]}
                  onPress={() => toggleAllergen(allergen.id)}
                >
                  {preferences.allergies?.includes(allergen.id) && (
                    <Ionicons name="checkmark" size={14} color="#FFF" />
                  )}
                  <Text style={[
                    styles.selectionChipText,
                    preferences.allergies?.includes(allergen.id) && styles.selectionChipTextActive,
                  ]}>
                    {allergen.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={20} color={Colors.primary} />
              <View>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingDescription}>Get meal suggestions and reminders</Text>
              </View>
            </View>
            <Switch
              value={preferences.notifications}
              onValueChange={(val) => setPreferences({ notifications: val })}
              trackColor={{ true: Colors.primaryLight, false: Colors.border }}
              thumbColor={preferences.notifications ? Colors.primary : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="alert-circle" size={20} color={Colors.warning} />
              <View>
                <Text style={styles.settingLabel}>Expiration Alerts</Text>
                <Text style={styles.settingDescription}>Get notified before food expires</Text>
              </View>
            </View>
            <Switch
              value={preferences.expirationAlerts}
              onValueChange={(val) => setPreferences({ expirationAlerts: val })}
              trackColor={{ true: Colors.primaryLight, false: Colors.border }}
              thumbColor={preferences.expirationAlerts ? Colors.primary : '#f4f3f4'}
            />
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.menuItemText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="document-text-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.menuItemText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="star-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.menuItemText}>Rate Mise</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="share-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.menuItemText}>Share with Friends</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* Version */}
        <Text style={styles.version}>Mise v1.0.0</Text>
        <Text style={styles.tagline}>Mise en place for your kitchen</Text>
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  planText: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  upgradeButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.round,
  },
  upgradeButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  statValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  proBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1B5E20',
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  proBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  proIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  proBannerText: {
    flex: 1,
  },
  proBannerTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  proBannerSubtitle: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  proPriceTag: {
    alignItems: 'flex-end',
  },
  proPrice: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  proPricePeriod: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    marginTop: -2,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    marginBottom: Spacing.md,
  },
  sectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  countBadge: {
    backgroundColor: Colors.primaryFaded,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
  },
  settingDescription: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  counterButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    minWidth: 24,
    textAlign: 'center',
  },
  skillSelector: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  skillChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surfaceElevated,
  },
  skillChipActive: {
    backgroundColor: Colors.primary,
  },
  skillChipText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  skillChipTextActive: {
    color: '#FFF',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  selectionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  selectionChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  selectionChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  selectionChipTextActive: {
    color: '#FFF',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  menuItemText: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: FontWeight.medium,
  },
  version: {
    textAlign: 'center',
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginTop: Spacing.md,
  },
  tagline: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
});
