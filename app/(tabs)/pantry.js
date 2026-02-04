import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, TextInput, Alert, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { FOOD_CATEGORIES } from '../../constants/categories';
import useStore from '../../stores/useStore';

export default function PantryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('expiration'); // expiration | name | category | added

  const pantryItems = useStore((s) => s.pantryItems);
  const removePantryItem = useStore((s) => s.removePantryItem);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    let items = [...pantryItems];

    // Search filter
    if (searchQuery) {
      items = items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (activeCategory !== 'all') {
      items = items.filter(item => item.category === activeCategory);
    }

    // Sort
    switch (sortBy) {
      case 'expiration':
        items.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
        break;
      case 'name':
        items.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'category':
        items.sort((a, b) => a.category.localeCompare(b.category));
        break;
      case 'added':
        items.sort((a, b) => new Date(b.added_date) - new Date(a.added_date));
        break;
    }

    return items;
  }, [pantryItems, searchQuery, activeCategory, sortBy]);

  const handleDeleteItem = (item) => {
    Alert.alert(
      'Remove Item',
      `Remove "${item.name}" from your pantry?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Used It',
          onPress: () => removePantryItem(item.id),
          style: 'default',
        },
        {
          text: 'Wasted It',
          onPress: () => {
            removePantryItem(item.id);
            // In production, log to waste tracker
          },
          style: 'destructive',
        },
      ]
    );
  };

  const getExpirationColor = (status) => {
    switch (status) {
      case 'expired': return Colors.expired;
      case 'critical': return Colors.expiringSoon;
      case 'warning': return Colors.warning;
      default: return Colors.fresh;
    }
  };

  const getExpirationText = (daysLeft) => {
    if (daysLeft <= 0) return 'Expired!';
    if (daysLeft === 1) return 'Tomorrow';
    if (daysLeft <= 7) return `${daysLeft} days`;
    if (daysLeft <= 30) return `${Math.ceil(daysLeft / 7)} weeks`;
    return `${Math.ceil(daysLeft / 30)} months`;
  };

  const getCategoryEmoji = (categoryId) => {
    const cat = FOOD_CATEGORIES.find(c => c.id === categoryId);
    return cat ? cat.emoji : '📦';
  };

  // Stats bar
  const expiredCount = pantryItems.filter(i => i.daysUntilExpiry <= 0).length;
  const criticalCount = pantryItems.filter(i => i.daysUntilExpiry > 0 && i.daysUntilExpiry <= 3).length;
  const freshCount = pantryItems.filter(i => i.daysUntilExpiry > 7).length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Pantry</Text>
          <Text style={styles.headerSubtitle}>{pantryItems.length} items tracked</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-item')}
        >
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Status Pills */}
      <View style={styles.statusRow}>
        {expiredCount > 0 && (
          <View style={[styles.statusPill, { backgroundColor: '#FFEBEE' }]}>
            <View style={[styles.statusDot, { backgroundColor: Colors.expired }]} />
            <Text style={[styles.statusText, { color: Colors.expired }]}>{expiredCount} Expired</Text>
          </View>
        )}
        {criticalCount > 0 && (
          <View style={[styles.statusPill, { backgroundColor: '#FFF3E0' }]}>
            <View style={[styles.statusDot, { backgroundColor: Colors.expiringSoon }]} />
            <Text style={[styles.statusText, { color: Colors.expiringSoon }]}>{criticalCount} Expiring Soon</Text>
          </View>
        )}
        <View style={[styles.statusPill, { backgroundColor: '#E8F5E9' }]}>
          <View style={[styles.statusDot, { backgroundColor: Colors.fresh }]} />
          <Text style={[styles.statusText, { color: Colors.fresh }]}>{freshCount} Fresh</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search pantry..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => {
            const sorts = ['expiration', 'name', 'category', 'added'];
            const idx = sorts.indexOf(sortBy);
            setSortBy(sorts[(idx + 1) % sorts.length]);
          }}
        >
          <Ionicons name="swap-vertical" size={18} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryFilters}
      >
        <TouchableOpacity
          style={[styles.categoryChip, activeCategory === 'all' && styles.categoryChipActive]}
          onPress={() => setActiveCategory('all')}
        >
          <Text style={[styles.categoryChipText, activeCategory === 'all' && styles.categoryChipTextActive]}>
            All ({pantryItems.length})
          </Text>
        </TouchableOpacity>
        {FOOD_CATEGORIES.map(cat => {
          const count = pantryItems.filter(i => i.category === cat.id).length;
          if (count === 0) return null;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryChip, activeCategory === cat.id && styles.categoryChipActive]}
              onPress={() => setActiveCategory(cat.id)}
            >
              <Text style={[styles.categoryChipText, activeCategory === cat.id && styles.categoryChipTextActive]}>
                {cat.emoji} {cat.label} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sort indicator */}
      <View style={styles.sortIndicator}>
        <Text style={styles.sortText}>
          Sorted by: {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}
        </Text>
      </View>

      {/* Pantry Items List */}
      <ScrollView
        style={styles.itemList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="basket-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No items found' : 'Your pantry is empty'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try a different search term' : 'Scan your kitchen to add items'}
            </Text>
            {!searchQuery && (
              <TouchableOpacity
                style={styles.emptyCTA}
                onPress={() => router.push('/(tabs)/scan')}
              >
                <Ionicons name="camera" size={18} color="#FFF" />
                <Text style={styles.emptyCTAText}>Scan Now</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.pantryItem}
              activeOpacity={0.7}
              onLongPress={() => handleDeleteItem(item)}
            >
              {/* Expiration indicator bar */}
              <View style={[styles.expirationBar, { backgroundColor: getExpirationColor(item.expirationStatus) }]} />
              
              <View style={styles.itemContent}>
                <View style={styles.itemLeft}>
                  <Text style={styles.itemEmoji}>{getCategoryEmoji(item.category)}</Text>
                  <View style={styles.itemDetails}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemQuantity}>
                      {item.quantity} {item.unit}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemRight}>
                  <View style={[styles.expirationBadge, { backgroundColor: `${getExpirationColor(item.expirationStatus)}15` }]}>
                    <Ionicons
                      name={item.expirationStatus === 'fresh' ? 'checkmark-circle' : 'time'}
                      size={14}
                      color={getExpirationColor(item.expirationStatus)}
                    />
                    <Text style={[styles.expirationText, { color: getExpirationColor(item.expirationStatus) }]}>
                      {getExpirationText(item.daysUntilExpiry)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteItem(item)}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.textTertiary} />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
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
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.md,
  },
  statusRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.round,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  sortButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryFilters: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryChipTextActive: {
    color: '#FFF',
  },
  sortIndicator: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  sortText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  itemList: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  pantryItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  expirationBar: {
    height: 3,
    width: '100%',
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: Spacing.md,
  },
  itemEmoji: {
    fontSize: 28,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  itemQuantity: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  expirationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    gap: 4,
  },
  expirationText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  deleteButton: {
    padding: Spacing.xs,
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
    textAlign: 'center',
  },
  emptyCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: BorderRadius.round,
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  emptyCTAText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
});
