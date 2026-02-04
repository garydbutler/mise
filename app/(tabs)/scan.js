import { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  Animated, ScrollView, Alert, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import useStore from '../../stores/useStore';
import { identifyFoodItems } from '../../lib/ai';

const { width } = Dimensions.get('window');

export default function ScanScreen() {
  const [scanning, setScanning] = useState(false);
  const [scanResults, setScanResults] = useState(null);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  const addPantryItem = useStore((s) => s.addPantryItem);
  const addScan = useStore((s) => s.addScan);
  const scansThisMonth = useStore((s) => s.scansThisMonth);
  const maxFreeScans = useStore((s) => s.maxFreeScans);
  const isPro = useStore((s) => s.isPro);

  // Start pulse animation
  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  };

  const handleScan = async () => {
    if (!isPro && scansThisMonth >= maxFreeScans) {
      Alert.alert(
        'Scan Limit Reached',
        `You've used all ${maxFreeScans} free scans this month. Upgrade to Pro for unlimited scans!`,
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade to Pro', onPress: () => router.push('/profile') },
        ]
      );
      return;
    }

    setScanning(true);
    startPulse();

    try {
      // In production, this would use the camera
      // For demo, we use mock AI analysis
      const results = await identifyFoodItems(null);
      setScanResults(results);
      setSelectedItems(new Set(results.map((_, i) => i)));
      addScan({ items: results, date: new Date().toISOString() });
    } catch (error) {
      Alert.alert('Scan Error', 'Unable to analyze the image. Please try again.');
    } finally {
      setScanning(false);
      pulseAnim.setValue(1);
    }
  };

  const toggleItem = (index) => {
    const newSet = new Set(selectedItems);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setSelectedItems(newSet);
  };

  const addSelectedToPantry = () => {
    if (!scanResults) return;
    
    const itemsToAdd = scanResults.filter((_, i) => selectedItems.has(i));
    itemsToAdd.forEach(item => {
      addPantryItem({
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        expiration_date: new Date(Date.now() + item.estimatedShelfLife * 86400000).toISOString(),
      });
    });

    Alert.alert(
      'Added to Pantry!',
      `${itemsToAdd.length} items have been added to your pantry.`,
      [{ text: 'View Pantry', onPress: () => router.push('/(tabs)/pantry') }]
    );
    setScanResults(null);
    setSelectedItems(new Set());
  };

  const getCategoryColor = (category) => {
    const colorMap = {
      produce: Colors.produce,
      dairy: Colors.dairy,
      protein: Colors.protein,
      grains: Colors.grains,
      frozen: Colors.frozen,
      condiments: Colors.condiments,
      beverages: Colors.beverages,
      snacks: Colors.snacks,
    };
    return colorMap[category] || Colors.textTertiary;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan Kitchen</Text>
        <View style={styles.scanCounter}>
          <Ionicons name="camera" size={16} color={Colors.primary} />
          <Text style={styles.scanCountText}>
            {isPro ? 'Unlimited' : `${scansThisMonth}/${maxFreeScans} scans`}
          </Text>
        </View>
      </View>

      {!scanResults ? (
        /* Camera / Scan View */
        <View style={styles.cameraContainer}>
          <View style={styles.cameraPlaceholder}>
            {/* Simulated camera viewfinder */}
            <View style={styles.viewfinder}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
              
              <View style={styles.viewfinderContent}>
                <Ionicons
                  name={scanning ? 'scan' : 'camera-outline'}
                  size={64}
                  color={scanning ? Colors.primary : 'rgba(255,255,255,0.5)'}
                />
                <Text style={styles.viewfinderText}>
                  {scanning ? 'Analyzing...' : 'Point at your fridge or pantry'}
                </Text>
              </View>
            </View>

            {/* Scan Button */}
            <View style={styles.scanButtonContainer}>
              <Animated.View style={{ transform: [{ scale: scanning ? pulseAnim : 1 }] }}>
                <TouchableOpacity
                  style={[styles.scanButton, scanning && styles.scanButtonActive]}
                  onPress={handleScan}
                  disabled={scanning}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={scanning ? 'hourglass' : 'camera'}
                    size={32}
                    color="#FFF"
                  />
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction} onPress={handleScan}>
              <View style={[styles.quickActionIcon, { backgroundColor: Colors.primaryFaded }]}>
                <Ionicons name="images" size={20} color={Colors.primary} />
              </View>
              <Text style={styles.quickActionText}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/add-item')}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="create" size={20} color={Colors.secondary} />
              </View>
              <Text style={styles.quickActionText}>Manual Add</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="barcode" size={20} color={Colors.info} />
              </View>
              <Text style={styles.quickActionText}>Barcode</Text>
            </TouchableOpacity>
          </View>

          {/* How it works */}
          <View style={styles.howItWorks}>
            <Text style={styles.howItWorksTitle}>How It Works</Text>
            <View style={styles.step}>
              <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
              <Text style={styles.stepText}>Point your camera at your fridge, pantry, or groceries</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
              <Text style={styles.stepText}>AI identifies all visible food items and estimates freshness</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View>
              <Text style={styles.stepText}>Review, confirm, and add items to your digital pantry</Text>
            </View>
          </View>
        </View>
      ) : (
        /* Scan Results View */
        <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.resultsHeader}>
            <Ionicons name="checkmark-circle" size={32} color={Colors.success} />
            <Text style={styles.resultsTitle}>
              Found {scanResults.length} Items!
            </Text>
            <Text style={styles.resultsSubtitle}>
              Tap items to select/deselect, then add to your pantry
            </Text>
          </View>

          {scanResults.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.resultItem,
                selectedItems.has(index) && styles.resultItemSelected,
              ]}
              onPress={() => toggleItem(index)}
              activeOpacity={0.7}
            >
              <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(item.category) }]} />
              <View style={styles.resultItemContent}>
                <Text style={styles.resultItemName}>{item.name}</Text>
                <Text style={styles.resultItemDetails}>
                  {item.quantity} {item.unit} · {item.category} · ~{item.estimatedShelfLife} days fresh
                </Text>
              </View>
              <View style={styles.resultItemRight}>
                <View style={styles.confidenceBadge}>
                  <Text style={styles.confidenceText}>{Math.round(item.confidence * 100)}%</Text>
                </View>
                <Ionicons
                  name={selectedItems.has(index) ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={selectedItems.has(index) ? Colors.primary : Colors.textTertiary}
                />
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.resultActions}>
            <TouchableOpacity
              style={styles.addAllButton}
              onPress={addSelectedToPantry}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle" size={20} color="#FFF" />
              <Text style={styles.addAllButtonText}>
                Add {selectedItems.size} Items to Pantry
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.rescanButton}
              onPress={() => { setScanResults(null); setSelectedItems(new Set()); }}
            >
              <Text style={styles.rescanButtonText}>Scan Again</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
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
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  scanCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
  },
  scanCountText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  cameraContainer: {
    flex: 1,
  },
  cameraPlaceholder: {
    marginHorizontal: Spacing.lg,
    height: width - Spacing.lg * 2,
    maxHeight: 360,
    backgroundColor: '#1A1A1A',
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewfinder: {
    width: '80%',
    height: '70%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: Colors.primary,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  viewfinderContent: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  viewfinderText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
  scanButtonContainer: {
    position: 'absolute',
    bottom: Spacing.lg,
  },
  scanButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
    ...Shadows.lg,
  },
  scanButtonActive: {
    backgroundColor: Colors.secondary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  quickAction: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  howItWorks: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  howItWorksTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  resultsHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  resultsTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginTop: Spacing.sm,
  },
  resultsSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadows.sm,
  },
  resultItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaded,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.md,
  },
  resultItemContent: {
    flex: 1,
  },
  resultItemName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  resultItemDetails: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  resultItemRight: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  confidenceBadge: {
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  confidenceText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  resultActions: {
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  addAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: BorderRadius.round,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  addAllButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  rescanButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  rescanButtonText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
});
