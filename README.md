# Mise - AI Kitchen Assistant

> *Mise en place* - Everything in its place. For your kitchen.

Mise is an AI-powered kitchen assistant that eliminates food waste and answers "what should I eat?" forever. Snap a photo of your fridge, get instant meal suggestions, track expiration dates, and reduce your household's $1,500/year food waste.

## The Problem

- **$408 billion** in food waste annually in the US
- **$1,500/year** wasted per household on average
- **130 million** US households affected
- "What should I eat?" - the most asked question in America

## The Solution

Mise uses AI vision to identify ingredients from photos, tracks expiration dates, and generates personalized recipe suggestions based on what you actually have in your kitchen.

## Features

### Core Loop
- **AI Kitchen Scanner** - Photo your fridge/pantry, AI identifies every ingredient
- **Smart Recipes** - Instant meal suggestions matched to YOUR ingredients
- **Expiration Tracking** - "Use it or lose it" alerts before food goes bad
- **Pantry Management** - Digital inventory of everything in your kitchen

### Smart Features
- **Meal Planning** - AI-generated weekly plans that minimize waste
- **Grocery Lists** - Only buy what you actually need
- **Waste Score** - Gamified tracking to reduce your food waste
- **Cooking Time Filters** - "Quick meal" (15 min) vs "Weekend project" (1+ hr)

### Personalization
- Dietary preferences & allergies
- Family size & cooking skill level
- Recipe favorites & cooking history
- Push notifications for expiring items

### Coming Soon
- Family sharing & household sync
- Barcode scanning
- Recipe import from URLs
- Nutritional tracking
- Shopping list sharing

## Tech Stack

- **Frontend:** React Native / Expo (mobile-first)
- **Backend:** Supabase (auth, database, storage)
- **State:** Zustand
- **AI:** OpenAI GPT-4o (food recognition + recipe generation)
- **Navigation:** Expo Router (file-based routing)

## Project Structure

```
mise/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.js       # Home dashboard
│   │   ├── scan.js        # AI camera scanner
│   │   ├── pantry.js      # Pantry management
│   │   ├── recipes.js     # Recipe suggestions
│   │   └── profile.js     # Profile & settings
│   ├── onboarding.js      # First-run experience
│   ├── add-item.js        # Manual item entry
│   └── _layout.js         # Root layout
├── components/            # Reusable components
├── constants/             # Theme, categories, config
├── lib/                   # Supabase, AI service
├── stores/                # Zustand state management
├── supabase/              # Database schema
└── assets/                # Images, fonts
```

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator (or Expo Go app)

### Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/garydbutler/mise.git
   cd mise
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Set up Supabase:
   - Create a project at [supabase.com](https://supabase.com)
   - Run the SQL from `supabase/schema.sql` in the SQL editor
   - Add your project URL and anon key to `.env`

5. Start the app:
   ```bash
   npx expo start
   ```

## Monetization

| Feature | Free | Pro ($5.99/mo) |
|---------|------|----------------|
| Kitchen Scans | 5/month | Unlimited |
| Basic Recipes | Yes | Yes |
| Expiration Tracking | - | Yes |
| Meal Planning | - | Yes |
| AI Chef Suggestions | - | Yes |
| Family Sharing | - | Yes |
| Waste Analytics | Basic | Full |

### Revenue Potential
- 130M US households as TAM
- 1% penetration = 1.3M users
- 10% conversion to Pro = 130K paying users
- $5.99/mo = **$9.3M ARR**

## Design Philosophy

- **Food-photography inspired** - Warm, fresh color palette
- **Herb green primary** (#2E7D32) - Trust, freshness, growth
- **Terracotta secondary** (#E65100) - Appetite, warmth
- **Golden accents** (#F9A825) - Premium, inviting
- **Clean, modern UI** - Focused on speed and clarity

## License

MIT

---

Built with love (and a well-organized kitchen) by Gary Butler.
