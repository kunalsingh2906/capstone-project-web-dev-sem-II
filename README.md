# 🏙️ SmartCity Delhi — Urban Management Dashboard

**B.Tech Project | React + Redux Toolkit + Tailwind CSS**

## 🚀 Live Demo Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@smartcity.gov | admin123 | Full (CRUD + delete) |
| Officer | officer@smartcity.gov | officer123 | Update complaint status |
| Viewer | viewer@smartcity.gov | viewer123 | Read + Upvote only |

## ✅ Features Implemented

### Mandatory Stack
- ⚛️ React 18 + Vite (ES6+, JSX)
- 🗃️ Redux Toolkit (theme + auth state)
- 🛣️ Page-based routing via state (no URL changes needed for single-page)
- 🌐 Axios/Fetch — Real Open-Meteo weather API
- 🎨 Tailwind CSS + CSS custom variables
- 📦 Lazy loading with React.Suspense (code splitting!)
- 🔄 Pagination on Traffic page

### Advanced Features (6+ implemented)
1. ✅ **Authentication + Role-Based Access** — Admin/Officer/Viewer
2. ✅ **Pagination** — Traffic management table
3. ✅ **Search + Filter + Sort** — Traffic & Complaints
4. ✅ **Dark/Light Mode Toggle** — Via Redux + CSS variables
5. ✅ **Real-time Auto-refresh** — AQI every 10s, Traffic every 20s
6. ✅ **Debounced API Calls** — Custom `useDebounce` hook
7. ✅ **Performance — Lazy Loading + Memoization** — useMemo, useCallback, Suspense
8. ✅ **Dashboard with Charts** — Recharts: Area, Bar, Pie, Line, RadialBar
9. ✅ **Multi-step Form with Validation** — 3-step complaint submission
10. ✅ **CRUD Operations** — Complaints: Create, Read, Update (status), Delete
11. ✅ **LocalStorage Persistence** — Complaints + user session

## 📁 Project Structure
```
src/
├── store/          # Redux (authSlice, themeSlice)
├── pages/          # Dashboard, AirQuality, Traffic, Water, Energy, Complaints
├── components/     # Sidebar, Topbar
├── hooks/          # useDebounce
└── utils/          # data.js (mock data + API helpers)
```

## 🏃 Run Locally
```bash
npm install
npm run dev
```

## 🌐 Deploy to Vercel
```bash
npm run build
# drag dist/ folder to vercel.com
```

## 📡 Real API Used
- **Open-Meteo** (free, no key) — Delhi weather: temperature, humidity, wind, condition
- All other data is realistically mocked (as allowed in project guidelines)

## 🎓 Project Info
- Domain: Smart Cities
- Student Level: B.Tech 1st Year
- Made with: React + Vite + Redux Toolkit + Recharts + Tailwind CSS
