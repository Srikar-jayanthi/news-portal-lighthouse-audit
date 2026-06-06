# News Portal with Puppeteer & Lighthouse Performance Auditing

A highly-optimized, responsive, and fully accessible news portal application built with Node.js/Express. It includes a automated performance testing suite using Puppeteer and Lighthouse to audit page performance metrics and Core Web Vitals against a strict performance budget.

---

## ⚡ Quick Start (Single Command)

To install all dependencies, start the application server, and run the automated Lighthouse performance audits, run the following command:

```bash
npm install && npm run test:all
```

Alternatively, to install dependencies and start the server so it remains running for manual testing:

```bash
npm install && npm start
```

---

## 📂 Project Structure

```text
├── data/
│   └── articles.json             # Mock database with 20+ articles (500+ words each)
├── public/
│   ├── css/
│   │   └── style.css             # Cyberpunk design system stylesheet
│   └── images/
│       ├── hero1.svg             # Optimized vector banner 1 (Tech/Web Dev)
│       ├── hero2.svg             # Optimized vector banner 2 (Security/Quantum)
│       └── hero3.svg             # Optimized vector banner 3 (UI/UX)
├── tests/
│   └── performance/
│       ├── lighthouse-articles.test.js  # Lighthouse audit for articles list
│       └── lighthouse-detail.test.js    # Lighthouse audit for article detail
├── performance-reports/          # Output directory for audit JSON files
│   ├── articles-lighthouse.json
│   └── article-detail-lighthouse.json
├── server.js                     # Express application server (SSR)
├── package.json                  # Scripts and dependencies
└── README.md                     # Documentation
```

---

## 🏛️ Architecture & Performance Optimizations

To achieve maximum Lighthouse audits and excellent Core Web Vitals, the following engineering principles were applied:

1. **Server-Side Rendering (SSR)**: By serving fully formed HTML from Node.js, we eliminate client-side JavaScript bundle fetching and execution times, bringing **Total Blocking Time (TBT)** to exactly `0ms`.
2. **Vector SVG Banners**: Standard PNGs/WebPs generated from design software can be around 1MB in size. We replaced them with beautiful, modern inline vector SVGs (under 3KB each). This reduced network payload by **99.8%**, dropping **Largest Contentful Paint (LCP)** and **First Contentful Paint (FCP)** to under **1.9s** under simulated throttled network conditions.
3. **Lazy Loading**: Images on the `/articles` list page are lazy-loaded using the native `loading="lazy"` attribute, ensuring they are only loaded as they scroll into view.
4. **Layout Stability (CLS = 0)**: We defined explicit aspect-ratio dimensions (`width` and `height`) on all `<img>` tags. This reserves rendering space and completely eliminates layout shifts during page load.
5. **Accessibility Core**: Semantically correct HTML (`<header>`, `<main>`, `<article>`, `<footer>`), descriptive labels, alt attributes, document language declarations (`lang="en"`), and high-contrast color choices (satisfying contrast guidelines) ensure we exceed the target accessibility rating.

---

## 🎯 Target Budgets vs. Audited Performance

Our latest Lighthouse audit results:

| Metric | Budget Target | Articles Page (`/articles`) | Detail Page (`/article/1`) |
| :--- | :--- | :--- | :--- |
| **Performance Score** | **&ge; 85** | **98** | **99** |
| **Accessibility Score** | **&ge; 90** | **95** | **95** |
| **First Contentful Paint (FCP)** | **&le; 2.0s** | 1.88s | 1.66s |
| **Largest Contentful Paint (LCP)** | **&le; 2.5s** | 1.88s | 1.66s |
| **Cumulative Layout Shift (CLS)** | **&le; 0.1** | 0.00006 | 0.0004 |
| **Total Blocking Time (TBT)** | **&le; 300ms** | 0ms | 0ms |

---

## 🔗 Route Specifications & Elements

The application serves the following routes, using specific `data-testid` elements for end-to-end automated verification:

### 1. Articles List Page (`/articles`)
- **Container**: `data-testid="articles-list"`
- **Search input**: `data-testid="search-input"`
- **Search button**: `data-testid="search-button"`
- **Article Card** (for each article):
  - `data-testid="article-card-{articleId}"`
  - `data-testid="article-title-{articleId}"`
  - `data-testid="article-excerpt-{articleId}"`
  - `data-testid="article-link-{articleId}"`

### 2. Article Detail Page (`/article/:id`)
- **Title**: `data-testid="article-title"`
- **Author**: `data-testid="article-author"`
- **Date**: `data-testid="article-date"`
- **Content**: `data-testid="article-content"` (contains over 500 words)
- **Image**: `data-testid="article-featured-image"`
- **Back Link**: `data-testid="back-to-articles"`

### 3. Search Page (`/search`)
- **Container**: `data-testid="search-results-list"`
- **Query display**: `data-testid="search-query-display"`
- **Results count**: `data-testid="results-count"`

---

## 🧪 Running Individual Scripts

If you want to run tasks separately:

* **Start the server locally**:
  ```bash
  npm start
  ```
  The site will be running at [http://localhost:3000](http://localhost:3000).

* **Run performance audits manually** (requires server running on port 3000):
  ```bash
  npm run test:performance
  ```
  This will create/overwrite the reports in `performance-reports/`.
