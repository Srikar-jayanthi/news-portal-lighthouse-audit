const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Read articles database
const articlesData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'articles.json'), 'utf8')
);

// HTML shell template helper to maintain semantic HTML and SEO/accessibility requirements
function renderLayout(title, pageContent, currentQuery = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Partnr News Portal: Stay updated with the latest technological developments and industry breakthroughs.">
  <title>${title} | Partnr News Portal</title>
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <header>
    <div class="nav-container">
      <a href="/articles" class="logo" aria-label="Partnr News Portal Home">
        <span style="font-weight: 800; text-transform: uppercase;">Partnr</span>
        <span style="font-weight: 300; font-size: 0.95rem; opacity: 0.8; border-left: 1px solid rgba(255,255,255,0.3); padding-left: 0.5rem; letter-spacing: 1px;">News Portal</span>
      </a>
      <form action="/search" method="GET" class="search-form" role="search">
        <input 
          type="text" 
          name="q" 
          placeholder="Search articles..." 
          value="${escapeHtml(currentQuery)}" 
          data-testid="search-input" 
          class="search-input" 
          aria-label="Search articles"
          required
        />
        <button type="submit" data-testid="search-button" class="search-button">Search</button>
      </form>
    </div>
  </header>

  <main>
    ${pageContent}
  </main>

  <footer>
    <div class="footer-links">
      <a href="#" class="footer-link">About Us</a>
      <a href="#" class="footer-link">Contact Us</a>
      <a href="#" class="footer-link">Privacy Policy</a>
      <a href="#" class="footer-link">Terms and Conditions</a>
    </div>
    <p>&copy; ${new Date().getFullYear()}-${new Date().getFullYear() + 1} Partnr News Portal. All rights reserved. Copyright, Partnr 2025-26</p>
  </footer>
</body>
</html>`;
}

// Simple HTML escaping helper for security and correctness
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Route: Redirect root to /articles
app.get('/', (req, res) => {
  res.redirect('/articles');
});

// Route: /articles
app.get('/articles', (req, res) => {
  const listHtml = articlesData.map(article => `
    <article class="article-card" data-testid="article-card-${article.id}">
      <div class="card-image-wrapper">
        <img 
          src="/images/${article.image}" 
          alt="Illustration representing ${escapeHtml(article.title)}" 
          width="360" 
          height="203" 
          loading="lazy" 
          class="card-image"
        />
      </div>
      <div class="card-content">
        <h2 class="card-title" data-testid="article-title-${article.id}">${escapeHtml(article.title)}</h2>
        <p class="card-excerpt" data-testid="article-excerpt-${article.id}">${escapeHtml(article.excerpt)}</p>
        <a href="/article/${article.id}" class="card-link" data-testid="article-link-${article.id}" aria-label="Read full article: ${escapeHtml(article.title)}">Read Article</a>
      </div>
    </article>
  `).join('');

  const content = `
    <h1 class="page-title">Latest Articles</h1>
    <div class="articles-grid" data-testid="articles-list">
      ${listHtml}
    </div>
  `;

  res.send(renderLayout('Latest Articles', content));
});

// Route: /article/:id
app.get('/article/:id', (req, res) => {
  const articleId = parseInt(req.params.id, 10);
  const article = articlesData.find(a => a.id === articleId);

  if (!article) {
    res.status(404).send(renderLayout('Article Not Found', `
      <div class="detail-container" style="text-align: center; padding: 4rem 1rem;">
        <h1 class="page-title">404 - Article Not Found</h1>
        <p style="margin-bottom: 2rem; color: var(--text-secondary);">The article you are looking for does not exist or has been moved.</p>
        <a href="/articles" class="btn-back">&larr; Back to articles</a>
      </div>
    `));
    return;
  }

  // Format the 500+ word content into HTML paragraphs
  const paragraphsHtml = article.content
    .split('\n\n')
    .map(para => `<p>${escapeHtml(para)}</p>`)
    .join('');

  const content = `
    <div class="detail-container">
      <a href="/articles" class="btn-back" data-testid="back-to-articles" aria-label="Return to articles listing">&larr; Back to articles</a>
      <h1 class="detail-title" data-testid="article-title">${escapeHtml(article.title)}</h1>
      
      <div class="detail-meta">
        <div class="meta-item">
          <span class="meta-label">Author:</span>
          <span class="meta-value" data-testid="article-author">${escapeHtml(article.author)}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Published:</span>
          <span class="meta-value" data-testid="article-date">${escapeHtml(article.date)}</span>
        </div>
      </div>

      <div class="detail-image-wrapper">
        <img 
          src="/images/${article.image}" 
          alt="Featured image for: ${escapeHtml(article.title)}" 
          width="800" 
          height="450" 
          class="detail-image"
          data-testid="article-featured-image"
        />
      </div>

      <article class="detail-content" data-testid="article-content">
        ${paragraphsHtml}
      </article>
    </div>
  `;

  res.send(renderLayout(article.title, content));
});

// Route: /search
app.get('/search', (req, res) => {
  const query = req.query.q || '';
  const trimmedQuery = query.trim().toLowerCase();

  const filtered = articlesData.filter(article => 
    article.title.toLowerCase().includes(trimmedQuery) ||
    article.excerpt.toLowerCase().includes(trimmedQuery) ||
    article.content.toLowerCase().includes(trimmedQuery)
  );

  const resultsHtml = filtered.map(article => `
    <article class="article-card" data-testid="article-card-${article.id}">
      <div class="card-image-wrapper">
        <img 
          src="/images/${article.image}" 
          alt="Illustration representing ${escapeHtml(article.title)}" 
          width="360" 
          height="203" 
          loading="lazy" 
          class="card-image"
        />
      </div>
      <div class="card-content">
        <h2 class="card-title" data-testid="article-title-${article.id}">${escapeHtml(article.title)}</h2>
        <p class="card-excerpt" data-testid="article-excerpt-${article.id}">${escapeHtml(article.excerpt)}</p>
        <a href="/article/${article.id}" class="card-link" data-testid="article-link-${article.id}" aria-label="Read full article: ${escapeHtml(article.title)}">Read Article</a>
      </div>
    </article>
  `).join('');

  const content = `
    <h1 class="page-title">Search Results</h1>
    
    <div class="search-info">
      Showing results for: <span data-testid="search-query-display">"${escapeHtml(query)}"</span> 
      &mdash; Found <span data-testid="results-count">${filtered.length}</span> article(s)
    </div>

    ${filtered.length > 0 ? `
      <div class="articles-grid" data-testid="search-results-list">
        ${resultsHtml}
      </div>
    ` : `
      <div style="text-align: center; padding: 3rem 1rem; color: var(--text-secondary);" data-testid="search-results-list">
        <p>No articles found matching your search term. Try another query or go back.</p>
        <a href="/articles" class="btn-back" style="margin-top: 1.5rem;">&larr; Back to articles</a>
      </div>
    `}
  `;

  res.send(renderLayout(`Search: "${query}"`, content, query));
});

// Handle 404 for other routes
app.use((req, res) => {
  res.status(404).send(renderLayout('Page Not Found', `
    <div style="text-align: center; padding: 5rem 1rem;">
      <h1 class="page-title">404 - Page Not Found</h1>
      <p style="margin-bottom: 2rem; color: var(--text-secondary);">The page you requested could not be found.</p>
      <a href="/articles" class="btn-back">&larr; Back to articles</a>
    </div>
  `));
});

// Start the server
app.listen(PORT, () => {
  console.log(`Partnr News Portal server is running on http://localhost:${PORT}`);
});
