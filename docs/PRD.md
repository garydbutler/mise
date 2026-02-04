# Product Requirements Document: Mise

## Vision

Mise eliminates the two biggest kitchen problems: "What should I eat?" and food waste. By combining AI vision, smart inventory tracking, and personalized recipe generation, Mise turns any kitchen into an organized, waste-free cooking machine.

## Market Opportunity

- **Total Addressable Market:** 130M US households
- **Problem Size:** $408B annual food waste in US ($1,500/household/year)
- **Trend:** Growing awareness of food waste + AI consumer adoption curve
- **Competitors:** Too Good To Go (restaurant focus), Supercook (text-only recipes), Fridge (limited AI)
- **Our Edge:** AI vision scanning + expiration tracking + waste gamification in one app

## Target Users

### Primary Persona: "Busy Parent"
- 30-50, family of 3-5
- Cooks 4-5 times per week
- Hates wasting food, forgets what's in the fridge
- Wants quick meal ideas with minimal shopping

### Secondary Persona: "Health-Conscious Single"
- 25-35, health-focused
- Meal preps, tracks nutrition
- Buys fresh produce but sometimes wastes it
- Wants variety in meals

## Feature Priority (MoSCoW)

### Must Have (MVP)
- [x] AI photo scanning for ingredient identification
- [x] Digital pantry with CRUD operations
- [x] Expiration date tracking with alerts
- [x] Recipe suggestions based on pantry contents
- [x] Cooking time filters (quick/easy/medium/project)
- [x] Dietary preferences and allergen management
- [x] User onboarding flow
- [x] Free/Pro tier gating

### Should Have (v1.1)
- [ ] Real camera integration (currently mock)
- [ ] Supabase auth and cloud sync
- [ ] Push notifications for expiring items
- [ ] Barcode scanning for packaged goods
- [ ] Recipe detail with step-by-step cooking mode
- [ ] Grocery list generation from recipes

### Could Have (v1.2)
- [ ] Family sharing with household sync
- [ ] Weekly meal plan calendar
- [ ] Nutritional tracking per recipe
- [ ] Recipe import from URLs
- [ ] Voice-guided cooking mode
- [ ] Smart grocery suggestions based on usage patterns

### Won't Have (for now)
- Social features / recipe sharing community
- Restaurant recommendations
- Delivery/ordering integration
- Smart appliance integration

## Monetization

| Tier | Price | Features |
|------|-------|----------|
| Free | $0 | 5 scans/mo, basic recipes, manual pantry |
| Pro | $5.99/mo | Unlimited scans, expiration alerts, meal planning, family sharing, AI chef |

### Revenue Model
- 1% US household penetration = 1.3M users
- 10% Pro conversion = 130K paying
- $5.99/mo = $9.3M ARR
- Expansion: white-label for grocers, recipe brand partnerships

## Technical Architecture

### Frontend
- React Native + Expo (iOS + Android + Web from one codebase)
- Expo Router for file-based navigation
- Zustand for client state management
- Expo Camera for photo scanning

### Backend
- Supabase: Auth, PostgreSQL database, file storage
- Row Level Security for multi-tenant data isolation
- Edge Functions for AI API orchestration

### AI Layer
- OpenAI GPT-4o Vision: food item identification from photos
- GPT-4o: recipe generation, meal planning, grocery optimization
- Future: fine-tuned model for faster/cheaper food recognition

### Database Schema
- 9 tables: users, preferences, pantry_items, recipes, meal_plans, scan_history, grocery_lists, waste_log, family_members
- See `supabase/schema.sql` for full schema

## Success Metrics

| Metric | Target (6 months) |
|--------|-------------------|
| Downloads | 10,000 |
| DAU/MAU | >30% |
| Avg pantry items per user | >15 |
| Scans per user per month | >3 |
| Pro conversion rate | >8% |
| User retention (30-day) | >40% |
| Food waste reduction per user | >20% |

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| AI accuracy on food ID | Medium | High | Human review + confidence scores + manual correction |
| User engagement drop | Medium | High | Expiration alerts keep users coming back; gamification |
| API costs at scale | High | Medium | Caching, fine-tuned models, batch processing |
| Competition | Medium | Medium | First-mover on combined scan + track + cook loop |

---

*Last updated: February 3, 2026*
*Author: Dwight K. Schrute, Assistant to the IT Applications Manager*
