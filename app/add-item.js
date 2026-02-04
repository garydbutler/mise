import { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, SafeAreaView, Alert, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../constants/theme';
import { FOOD_CATEGORIES, UNITS, DEFAULT_SHELF_LIFE } from '../constants/categories';
import useStore from '../stores/useStore';

export default function AddItemScreen() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('produce');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('each');
  const [daysUntilExpiry, setDaysUntilExpiry] = useState('');
  const [showUnits, setShowUnits] = useState(false);

  const addPantryItem = useStore((s) => s.addPantryItem);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter the item name.');
      return;
    }

    const expirationDays = daysUntilExpiry
      ? parseInt(daysUntilExpiry)
      : DEFAULT_SHELF_LIFE[category] || 14;

    addPantryItem({
      name: name.trim(),
      category,
      quantity: parseFloat(quantity) || 1,
      unit,
      expiration_date: new Date(Date.now() + expirationDays * 86400000).toISOString(),
    });

    Alert.alert('Added!', `${name} has been added to your pantry.`, [
      { text: 'Add Another', onPress: () => { setName(''); setQuantity('1'); setDaysUntilExpiry(''); } },
      { text: 'Done', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.form}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Item Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Item Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Chicken Breast, Milk, Spinach..."
            placeholderTextColor={Colors.textTertiary}
            value={name}
            onChangeText={setName}
            autoFocus
          />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryGrid}>
            {FOOD_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryOption, category === cat.id && { borderColor: cat.color, backgroundColor: `${cat.color}15` }]}
                onPress={() => {
                  setCategory(cat.id);
                  if (!daysUntilExpiry) setDaysUntilExpiry('');
                }}
              >
                <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                <Text style={[styles.categoryLabel, category === cat.id && { color: cat.color, fontWeight: FontWeight.semibold }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quantity & Unit */}
        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Quantity</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              placeholderTextColor={Colors.textTertiary}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={[styles.field, { flex: 1.5 }]}>
            <Text style={styles.label}>Unit</Text>
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setShowUnits(!showUnits)}
            >
              <Text style={styles.selectorText}>{unit}</Text>
              <Ionicons name="chevron-down" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
            {showUnits && (
              <View style={styles.dropdown}>
                <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                  {UNITS.map(u => (
                    <TouchableOpacity
                      key={u}
                      style={[styles.dropdownItem, unit === u && styles.dropdownItemActive]}
                      onPress={() => { setUnit(u); setShowUnits(false); }}
                    >
                      <Text style={[styles.dropdownText, unit === u && { color: Colors.primary }]}>{u}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </View>

        {/* Expiration */}
        <View style={styles.field}>
          <Text style={styles.label}>Days Until Expiration</Text>
          <Text style={styles.hint}>
            Leave blank for default ({DEFAULT_SHELF_LIFE[category] || 14} days for {category})
          </Text>
          <TextInput
            style={styles.input}
            placeholder={`${DEFAULT_SHELF_LIFE[category] || 14}`}
            placeholderTextColor={Colors.textTertiary}
            value={daysUntilExpiry}
            onChangeText={setDaysUntilExpiry}
            keyboardType="number-pad"
          />
        </View>

        {/* Quick Add Suggestions */}
        <View style={styles.field}>
          <Text style={styles.label}>Quick Add</Text>
          <View style={styles.quickAddGrid}>
            {[
              { name: 'Milk', cat: 'dairy', emoji: '🥛' },
              { name: 'Eggs', cat: 'dairy', emoji: '🥚' },
              { name: 'Bread', cat: 'grains', emoji: '🍞' },
              { name: 'Butter', cat: 'dairy', emoji: '🧈' },
              { name: 'Chicken', cat: 'protein', emoji: '🍗' },
              { name: 'Apples', cat: 'produce', emoji: '🍎' },
              { name: 'Bananas', cat: 'produce', emoji: '🍌' },
              { name: 'Onions', cat: 'produce', emoji: '🧅' },
            ].map(item => (
              <TouchableOpacity
                key={item.name}
                style={styles.quickAddChip}
                onPress={() => {
                  setName(item.name);
                  setCategory(item.cat);
                }}
              >
                <Text style={styles.quickAddEmoji}>{item.emoji}</Text>
                <Text style={styles.quickAddText}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, !name.trim() && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!name.trim()}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle" size={20} color="#FFF" />
          <Text style={styles.saveButtonText}>Add to Pantry</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  form: {
    flex: 1,
    padding: Spacing.lg,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  hint: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectorText: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  dropdown: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    zIndex: 100,
    ...Shadows.lg,
  },
  dropdownItem: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dropdownItemActive: {
    backgroundColor: Colors.primaryFaded,
  },
  dropdownText: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 6,
  },
  categoryEmoji: {
    fontSize: 18,
  },
  categoryLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  quickAddGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  quickAddChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  quickAddEmoji: {
    fontSize: 16,
  },
  quickAddText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: BorderRadius.round,
    gap: Spacing.sm,
    marginBottom: 40,
    ...Shadows.md,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
});
