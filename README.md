# AcceleratorX LMS - New Frontend

A modern, performant Learning Management System frontend built with React, TypeScript, and cutting-edge web technologies.

## 🚀 Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 7 |
| **UI Components** | Shadcn UI |
| **Styling** | Tailwind CSS 4 |
| **State Management** | Zustand + TanStack Query |
| **Routing** | React Router 7 |
| **Forms** | React Hook Form + Zod |
| **Animations** | Motion (Framer Motion) |
| **Icons** | Lucide React |

## 📚 Documentation

Comprehensive documentation is available in the `/docs` folder:

| Document | Description |
|----------|-------------|
| [01-PROJECT-OVERVIEW.md](./docs/01-PROJECT-OVERVIEW.md) | Project goals, tech stack, feature modules |
| [02-FOLDER-STRUCTURE.md](./docs/02-FOLDER-STRUCTURE.md) | Complete folder structure plan |
| [03-COMPONENT-ARCHITECTURE.md](./docs/03-COMPONENT-ARCHITECTURE.md) | Component patterns and examples |
| [04-API-INTEGRATION.md](./docs/04-API-INTEGRATION.md) | API client, endpoints, TanStack Query |
| [05-PAGE-STRUCTURE.md](./docs/05-PAGE-STRUCTURE.md) | Routes and page layouts |
| [06-STATE-MANAGEMENT.md](./docs/06-STATE-MANAGEMENT.md) | Zustand stores and state patterns |
| [07-DEPENDENCIES-SETUP.md](./docs/07-DEPENDENCIES-SETUP.md) | Dependencies and configuration |
| [08-UI-UX-GUIDELINES.md](./docs/08-UI-UX-GUIDELINES.md) | Design system and UI patterns |

## 🏃‍♂️ Quick Start

```bash
# Install dependencies
npm install

# Initialize Shadcn UI
npx shadcn@latest init

# Add required components
npx shadcn@latest add button input card dialog tabs table avatar badge toast skeleton sheet calendar dropdown-menu form select checkbox textarea switch navigation-menu breadcrumb popover tooltip alert-dialog scroll-area progress alert sonner command pagination collapsible accordion sidebar separator radio-group label

# Start development server
npm run dev
```

## 📁 Project Structure (Summary)

```
src/
├── api/           # API client and services
├── components/    # Reusable UI components
│   ├── ui/        # Shadcn components
│   ├── common/    # Shared components
│   ├── layout/    # Layout components
│   ├── cards/     # Card components
│   └── ...
├── features/      # Feature-based modules
│   ├── dashboard/
│   ├── classes/
│   ├── assignments/
│   └── ...
├── hooks/         # Global custom hooks
├── lib/           # Utilities and configs
├── pages/         # Page components
├── routes/        # Router configuration
├── store/         # Zustand stores
├── types/         # TypeScript types
└── utils/         # Helper functions
```

## 🎯 Feature Modules

### Customer Portal
- ✅ Dashboard
- ✅ Classes (Live, Recordings, Notes)
- ✅ Assignments
- ✅ Doubts
- ✅ Resources
- ✅ Certificates
- ✅ Community
- ✅ Jobs
- ✅ Interview Preparation
- ✅ Portfolio
- ✅ Profile & Settings
- ✅ Wallet & Payments
- ✅ Cart & Checkout (v2)
- ✅ Notifications
- ✅ AI Chatbot (Acce-Bud)

### Mentor Portal
- ✅ Mentor Dashboard
- ✅ Class Management
- ✅ Solve Doubts
- ✅ Attendance

### Admin Portal
- ✅ Admin Dashboard
- ✅ User Management
- ✅ Mentor Management
- ✅ Batch Management
- ✅ Class Management
- ✅ Assignment Management
- ✅ Job Management
- ✅ Resource Management

## 🔌 Backend API

This frontend connects to the AcceleratorX LMS Backend. Key points:

- **V2 APIs**: Prioritize endpoints with `.v2` suffix
- **Authentication**: Session-based with OTPless integration
- **Request Signing**: Secure API communication
- **Real-time**: WebSocket for live features (future)

See [04-API-INTEGRATION.md](./docs/04-API-INTEGRATION.md) for complete API documentation.

## 🛠️ Development

```bash
# Development
npm run dev         # Start dev server at localhost:3000

# Building
npm run build       # Production build
npm run preview     # Preview production build

# Code Quality
npm run lint        # Run ESLint
npm run format      # Format with Prettier
```

## 📋 Implementation Phases

| Phase | Duration | Focus |
|-------|----------|-------|
| 1 | Week 1-2 | Foundation, Auth, Routing |
| 2 | Week 3-4 | Dashboard, Classes, Assignments |
| 3 | Week 5-6 | Doubts, Resources, Certificates |
| 4 | Week 7-8 | Cart, Wallet, Jobs |
| 5 | Week 9-10 | Mentor & Admin Portals |
| 6 | Week 11-12 | Polish, Testing, Launch |

## 🤝 Contributing

1. Follow the folder structure in `02-FOLDER-STRUCTURE.md`
2. Use component patterns from `03-COMPONENT-ARCHITECTURE.md`
3. Follow UI/UX guidelines in `08-UI-UX-GUIDELINES.md`
4. Write TypeScript types for all data structures
5. Use TanStack Query for server state
6. Keep animations subtle (< 300ms)

## 📄 License

Private - AcceleratorX

---

## Original Vite Template Info

This project was bootstrapped with Vite React TypeScript template.

### Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
# latest-LMS
# latest-LMS
