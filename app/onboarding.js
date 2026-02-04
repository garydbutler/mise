import { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, Animated, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../constants/theme';
import useStore from '../stores/useStore';

const { width, height } = Dimensions.get('window');

const ONBOARDING_SLIDES = [
  {
    id: '1',
    icon: 'camera',
    iconBg: Colors.primaryFaded,
    iconColor: Colors.primary,
    title: 'Snap Your Kitchen',
    subtitle: 'Take a photo of your fridge or pantry and let AI identify every ingredient instantly.',
    accent: Colors.primary,
  },
  {
    id: '2',
    icon: 'restaurant',
    iconBg: Colors.secondaryFaded,
    iconColor: Colors.secondary,
    title: 'Cook What You Have',
    subtitle: 'Get personalized recipe suggestions based on ingredients already in your kitchen. No more "what should I eat?"',
    accent: Colors.secondary,
  },
  {
    id: '3',
    icon: 'timer',
    iconBg: '#FFF3E0',
    iconColor: Colors.accent,
    title: 'Use It or Lose It',
    subtitle: 'Smart expiration tracking alerts you before food goes bad. Save money, reduce waste.',
    accent: Colors.accentDark,
  },
  {
    id: '4',
    icon: 'trending-down',
    iconBg: '#E3F2FD',
    iconColor: Colors.info,
    title: 'Waste Less, Save More',
    subtitle: 'The average household wastes $1,500 in food per year. Mise helps you keep that money in your pocket.',
    accent: Colors.info,
  },
];

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const setOnboarded = useStore((s) => s.setOnboarded);

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      completeOnboarding();
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const completeOnboarding = () => {
    setOnboarded(true);
    router.replace('/(tabs)');
  };

  const renderSlide = ({ item, index }) => (
    <View style={[styles.slide, { width }]}>
      <View style={styles.slideContent}>
        {/* Icon Circle */}
        <View style={[styles.iconCircle, { backgroundColor: item.iconBg }]}>
          <View style={[styles.iconInner, { backgroundColor: item.iconBg }]}>
            <Ionicons name={item.icon} size={64} color={item.iconColor} />
          </View>
        </View>

        {/* Title & Subtitle */}
        <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
    </View>
  );

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {ONBOARDING_SLIDES.map((_, index) => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 24, 8],
          extrapolate: 'clamp',
        });
        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: 'clamp',
        });
        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                opacity,
                backgroundColor: ONBOARDING_SLIDES[currentIndex].accent,
              },
            ]}
          />
        );
      })}
    </View>
  );

  const isLast = currentIndex === ONBOARDING_SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Skip */}
      <View style={styles.header}>
        <Text style={styles.logo}>mise</Text>
        {!isLast && (
          <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={ONBOARDING_SLIDES}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        keyExtractor={(item) => item.id}
        bounces={false}
      />

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        {renderDots()}
        <TouchableOpacity
          style={[styles.nextButton, { backgroundColor: ONBOARDING_SLIDES[currentIndex].accent }]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>
            {isLast ? "Let's Go!" : 'Next'}
          </Text>
          <Ionicons
            name={isLast ? 'checkmark' : 'arrow-forward'}
            size={20}
            color="#FFF"
            style={{ marginLeft: 8 }}
          />
        </TouchableOpacity>
      </View>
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
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  logo: {
    fontSize: 28,
    fontWeight: FontWeight.heavy,
    color: Colors.primary,
    fontStyle: 'italic',
    letterSpacing: -1,
  },
  skipButton: {
    padding: Spacing.sm,
  },
  skipText: {
    fontSize: FontSize.md,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    maxWidth: 400,
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  iconInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize.hero,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
    marginBottom: Spacing.md,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  bottomControls: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: BorderRadius.round,
    width: '100%',
    maxWidth: 360,
  },
  nextButtonText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },
});
