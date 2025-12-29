# Trade-A-Skill PRD (Product Requirements Document)

## Original Problem Statement
Trade-A-Skill is a decentralized, barter-based skill exchange platform where users trade knowledge and skills instead of money. The platform focuses on trust-first onboarding, skill credibility, fair trackable exchanges, and long-term user retention.

## User Personas

### Primary Users
1. **Skill Seekers** - Users looking to learn new skills without monetary investment
2. **Skill Providers** - Users with expertise willing to teach in exchange for learning something new
3. **Hybrid Users** - Most users who both teach and learn

### User Demographics
- Age: 18-45
- Tech-savvy professionals, students, hobbyists
- Value learning and knowledge sharing
- Prefer collaborative over transactional relationships

## Core Requirements (Static)

### Authentication & Verification
- [x] Email-based registration with password hashing (bcrypt)
- [x] Email verification via Resend (15-minute expiry tokens)
- [x] JWT-based authentication
- [x] Protected route handling

### User Profile Management
- [x] User profile with bio, availability
- [x] Skills Offered (with category, level, description)
- [x] Skills Wanted (for matching)
- [x] Rating and endorsement system

### Skill Exchange System
- [x] Exchange request workflow (Pending → Accepted → Completed/Cancelled)
- [x] Messaging system (enabled after exchange acceptance)
- [x] Review system for completed exchanges
- [x] Endorsement system for skill credibility

### Dashboard & Discovery
- [x] Dashboard with stats (rating, exchanges, skills count)
- [x] Skill matching based on wanted skills
- [x] To-do manager for personal tasks
- [x] Marketplace with search and filters

## What's Been Implemented (December 2024)

### Backend (FastAPI + MongoDB)
- Complete authentication system with JWT and email verification
- User profile CRUD operations
- Skills offered/wanted management
- Exchange request workflow with status management
- Polling-based messaging system
- Review and rating system
- To-do list functionality
- Dashboard statistics API

### Frontend (React + Tailwind + shadcn/ui)
- Modern dark theme with Electric Violet (#7C3AED) accent
- Landing page with hero, features, how it works sections
- Authentication flow (register, login, verify email)
- Protected route handling
- Dashboard with stats, skill matches, todos
- Profile management with skill CRUD
- Marketplace with search and category/level filters
- Exchange management with accept/complete/cancel actions
- Chat interface for accepted exchanges
- Review submission for completed exchanges

### Third-Party Integrations
- **Resend**: Email verification service
- **JWT**: Token-based authentication

## Prioritized Backlog

### P0 - Critical (Next Sprint)
- [ ] Password reset functionality
- [ ] Profile image upload
- [ ] Real-time notifications for exchange status changes

### P1 - High Priority
- [ ] Google OAuth integration (via Emergent-managed auth)
- [ ] Calendar integration for scheduling sessions
- [ ] Advanced skill matching algorithm
- [ ] Email notifications for new exchange requests

### P2 - Medium Priority
- [ ] Endorsement restrictions (only after completed exchange)
- [ ] Skill balance indicator (teach vs learn ratio)
- [ ] Activity feed on dashboard
- [ ] Search users by name

### P3 - Nice to Have
- [ ] AI-assisted skill matching
- [ ] Dispute resolution system
- [ ] Achievement badges/gamification
- [ ] Mobile app version

## Technical Architecture

```
Frontend (React)           Backend (FastAPI)           Database (MongoDB)
     │                           │                           │
     ├── Landing Page            ├── /api/auth/*             ├── users
     ├── Auth Pages              ├── /api/users/*            ├── skills
     ├── Dashboard               ├── /api/skills/*           ├── wanted_skills
     ├── Profile                 ├── /api/exchanges/*        ├── exchanges
     ├── Marketplace             ├── /api/messages/*         ├── messages
     ├── Exchanges               ├── /api/reviews/*          ├── reviews
     └── Chat                    ├── /api/todos/*            └── todos
                                 └── /api/dashboard/*
```

## Next Action Items
1. Implement password reset flow
2. Add profile image upload functionality
3. Add real-time notifications using polling
4. Consider adding Google OAuth for faster onboarding
5. Implement email notifications for exchange events
