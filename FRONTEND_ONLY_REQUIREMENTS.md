# CodeBattle Frontend - Core Requirements Document

This document outlines the specific requirements for the CodeBattle frontend application, independent of backend implementation details.

---

## 🏗️ Technical Stack Requirements

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (Strict mode)
- **Styling**: Tailwind CSS
- **State Management**: Zustand (Global state), React Context (Local feature state)
- **Editor**: Monaco Editor (React wrapper)
- **API Client**: Axios (with interceptors for auth)
- **Real-time**: Socket.io-client
- **Icons**: Lucide React or similar SVG icon set

---

## 🎨 UI/UX Requirements

### 1. Visual Design
- **Theme**: Unified Dark Mode (Slate/Zinc/Gray palette)
- **Aesthetics**: Modern, minimalist, high contrast for code readability.
- **Interactions**: Subtle hover states, smooth transitions (0.2s), and clear focus indicators.
- **Layouts**: Responsive grid systems (Mobile to Desktop).

### 2. Layout Components
- **Navbar**: Persistent navigation with user session status, ELO display, and mobile menu.
- **Footer**: Information links, social handles, and versioning.
- **Sidebar (Lobby)**: Filtering options and user quick-stats.

---

## 📱 Feature Requirements (Frontend-Centric)

### 1. Authentication Interface
- [ ] Responsive login and signup forms with real-time field validation.
- [ ] Password strength indicator (visual feedback).
- [ ] Persistent session handling via `localStorage` or `cookies`.
- [ ] Loading states (spinners/skeletons) during API calls.

### 2. Lobby & Matchmaking
- [ ] Searchable topic list with difficulty badges (Easy, Medium, Hard).
- [ ] Filterable cards by category (e.g., Arrays, DP, Strings).
- [ ] Real-time "Players Online" counter.
- [ ] Private/Public room creation toggle.

### 3. Battle Arena (Core Feature)
- [ ] **Dual-Pane Layout**: Split-screen for editor and problem description.
- [ ] **Real-time Sync**: Debounced code synchronization to reflect opponent's progress (visual indicator).
- [ ] **Code Editor**: Support for syntax highlighting, indentation, and basic autocomplete.
- [ ] **Test Runner**: Console output area for test case results (Pass/Fail).
- [ ] **Timer**: Visual countdown with "Final 60 Seconds" urgency styling.
- [ ] **Chat**: Integrated room chat with system notifications (e.g., "Opponent joined").

### 4. Analytics & Profiles
- [ ] Interactive charts for performance (e.g., win/loss ratio over time).
- [ ] User profile page with editable bio and language preferences.
- [ ] Leaderboard with pagination and "Find My Rank" feature.

---

## ⚙️ Performance & Quality Requirements

- **Lighthouse Scores**: 
  - Performance: > 90
  - Accessibility: > 95
  - Best Practices: > 90
  - SEO: > 90
- **Responsiveness**: Support for 375px (Mobile) to 1440px (Desktop) resolutions.
- **Type Safety**: No `any` types allowed in the codebase.
- **Error Handling**: Graceful error boundaries for component failures and toast notifications for API errors.
- **Accessibility**: ARIA labels on all interactive elements, keyboard navigation support for the editor and buttons.

---

## 🔌 API & Integration Specifications (Frontend Perspective)

- **Interceptors**: Automatically attach `Authorization` headers and handle 401/403 responses by redirecting to login.
- **Caching**: Implement simple caching for static data (like topic lists) to reduce redundant API calls.
- **Socket Events**: Handle reconnection logic and state synchronization if the user refreshes during a match.

---

## 🛠️ Development & Tooling Requirements

- **Package Manager**: npm or yarn
- **Linting**: ESLint (Next.js defaults + strict-standard)
- **Formatting**: Prettier
- **Git Hooks**: Husky for pre-commit linting (optional but recommended)
- **Testing**: Jest + React Testing Library (for core logic/components)

---

## 📜 Coding Standards

- **Component Patterns**: Functional components with Hooks.
- **Naming Conventions**: 
  - PascalCase for components.
  - camelCase for variables/functions.
  - kebab-case for CSS classes (via Tailwind).
- **Organization**: Components should be grouped by feature (e.g., `components/lobby`, `components/editor`).
- **Documentation**: JSDoc for complex utility functions and exported hooks.
