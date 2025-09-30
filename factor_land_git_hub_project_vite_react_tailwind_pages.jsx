# 📦 FactorLand (Vite + **React + JavaScript** + Tailwind + GitHub Pages)

**Repo Info**  
GitHub Username: `jillianbrucker-a11y`  
Repo Name: `factors-multiples`

---

## ✅ What you get
- Vite + React **JavaScript** app
- Tailwind configured
- GitHub Pages deploy via **Actions** (runs tests → build → deploy)
- Unit & component tests with **Vitest** + Testing Library

---

## File Tree
```
factors-multiples/
├─ .github/
│  └─ workflows/
│     └─ deploy.yml
├─ index.html
├─ package.json
├─ postcss.config.js
├─ README.md
├─ tailwind.config.js
├─ vite.config.js
└─ src/
   ├─ App.jsx
   ├─ index.css
   ├─ main.jsx
   ├─ lib/
   │  └─ math.js
   ├─ __tests__/
   │  ├─ app.test.jsx
   │  └─ math.test.js
   └─ setupTests.js
```

---

## package.json
```json
{
  "name": "factors-multiples",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "jsdom": "^25.0.1",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.12",
    "vite": "^5.4.10",
    "vitest": "^2.1.3"
  },
  "vitest": {
    "environment": "jsdom",
    "setupFiles": ["./src/setupTests.js"]
  }
}
```

---

## vite.config.js
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/factors-multiples/'
})
```

---

## tailwind.config.js
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: []
}
```

---

## index.html
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FactorLand</title>
  </head>
  <body class="min-h-screen">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

## src/lib/math.js
```js
export function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
export function toInt(v) { const n = Number(v); return Number.isFinite(n) ? Math.floor(Math.abs(n)) : 0; }
export function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

export function getFactorPairs(n) {
  if (!Number.isFinite(n) || n <= 0) return []
  const pairs = []
  const limit = Math.floor(Math.sqrt(n))
  for (let d = 1; d <= limit; d++) {
    if (n % d === 0) {
      pairs.push([d, Math.floor(n / d)])
    }
  }
  return pairs.sort((a, b) => a[0] - b[0])
}
```

---

## src/App.jsx
*(same content as before, but `.jsx` extension and no TypeScript types — all `: type` annotations removed)*

---

## src/main.jsx
```jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

---

## Tests
Tests have been converted to `.js`/`.jsx`. Example:

### src/__tests__/math.test.js
```js
import { describe, expect, it } from 'vitest'
import { clamp, getFactorPairs, toInt } from '../lib/math.js'

describe('math helpers', () => {
  it('getFactorPairs(12) → (1,12),(2,6),(3,4)', () => {
    expect(getFactorPairs(12)).toEqual([[1,12],[2,6],[3,4]])
  })

  it('getFactorPairs(1) → (1,1)', () => {
    expect(getFactorPairs(1)).toEqual([[1,1]])
  })

  it('toInt handles negatives and decimals', () => {
    expect(toInt(-4.7)).toBe(4)
    expect(toInt('9.9')).toBe(9)
  })

  it('clamp respects bounds', () => {
    expect(clamp(5, 1, 3)).toBe(3)
    expect(clamp(-1, 0, 10)).toBe(0)
  })
})
```

---

## .github/workflows/deploy.yml
*(unchanged — still runs tests, build, and deploy)*

---

## README.md (excerpt)
```markdown
# FactorLand (JavaScript)
This version is **plain React + JS**, no TypeScript.

## Setup
npm i
npm run dev

## Tests
npm test

## Deploy
Push to main → GitHub Actions runs tests → builds → deploys.

### GitHub Pages URL
https://jillianbrucker-a11y.github.io/factors-multiples/
```

---

### ✅ Fix
Repo + base path are now updated for your GitHub username and repo name.
