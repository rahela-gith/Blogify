'use strict';

// ==========================================
// NAVBAR
// ==========================================

const nav = document.querySelector('.mobile-nav');
const navMenuBtn = document.querySelector('.nav-menu-btn');
const navCloseBtn = document.querySelector('.nav-close-btn');

const navToggleFunc = function () { nav.classList.toggle('active'); }

navMenuBtn.addEventListener('click', navToggleFunc);
navCloseBtn.addEventListener('click', navToggleFunc);

// ==========================================
// THEME TOGGLE
// ==========================================

const themeBtn = document.querySelectorAll('.theme-btn');

for (let i = 0; i < themeBtn.length; i++) {

  themeBtn[i].addEventListener('click', function () {

    document.body.classList.toggle('light-theme');
    document.body.classList.toggle('dark-theme');

    for (let i = 0; i < themeBtn.length; i++) {

      themeBtn[i].classList.toggle('light');
      themeBtn[i].classList.toggle('dark');

    }

  });

}

// ==========================================
// BLOG DATA - Fetch and Render
// ==========================================

let allBlogs = [];
let visibleCount = 0;
const initialLoad = 6;
const loadMoreCount = 4;

async function fetchBlogs() {
  try {
    const response = await fetch('./data/blogs.json');
    if (!response.ok) throw new Error('Failed to fetch blog data');
    allBlogs = await response.json();
    return allBlogs;
  } catch (error) {
    console.error('Error loading blogs:', error);
    return [];
  }
}

function createBlogCard(blog) {
  return `
    <div class="blog-card" data-id="${blog.id}">
      <div class="blog-card-banner">
        <img src="${blog.image}" alt="${blog.title}" width="250" class="blog-banner-img">
      </div>
      <div class="blog-content-wrapper">
        <button class="blog-topic text-tiny">${blog.topic}</button>
        <h3>
          <a href="./blog-details.html?id=${blog.id}" class="h3 blog-title-link">
            ${blog.title}
          </a>
        </h3>
        <p class="blog-text">
          ${blog.summary}
        </p>
        <div class="wrapper-flex">
          <div class="profile-wrapper">
            <img src="${blog.authorImage}" alt="${blog.author}" width="50">
          </div>
          <div class="wrapper">
            <a href="#" class="h4">${blog.author}</a>
            <p class="text-sm">
              <time datetime="${blog.date}">${blog.date}</time>
              <span class="separator"></span>
              <ion-icon name="time-outline"></ion-icon>
              <time datetime="PT${blog.readTime.replace(' min', 'M')}">${blog.readTime}</time>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBlogCards() {
  const container = document.getElementById('blog-card-group');
  if (!container) return;

  const end = Math.min(visibleCount, allBlogs.length);
  let html = '';

  for (let i = 0; i < end; i++) {
    html += createBlogCard(allBlogs[i]);
  }

  container.innerHTML = html;

  const loadMoreBtn = document.querySelector('.load-more');
  if (loadMoreBtn) {
    loadMoreBtn.style.display = visibleCount >= allBlogs.length ? 'none' : 'block';
  }
}

function loadMore() {
  visibleCount += loadMoreCount;
  renderBlogCards();
}

// ==========================================
// BLOG DETAILS VIEW
// ==========================================

function showBlogDetails(blog) {
  const detailsPage = document.getElementById('blog-details-page');
  const heroSection = document.querySelector('.hero');
  const mainSection = document.querySelector('.main');
  const detailsContent = document.getElementById('blog-details-content');

  if (!detailsPage) return;

  // Hide home sections, show details
  if (heroSection) heroSection.style.display = 'none';
  if (mainSection) mainSection.style.display = 'none';
  detailsPage.style.display = 'block';

  // Render blog content
  let contentHtml = '';

  if (blog.content && Array.isArray(blog.content)) {
    blog.content.forEach(section => {
      switch (section.type) {
        case 'paragraph':
          contentHtml += `<p>${section.text}</p>`;
          break;
        case 'heading':
          contentHtml += `<h2>${section.text}</h2>`;
          break;
        case 'subheading':
          contentHtml += `<h3>${section.text}</h3>`;
          break;
        case 'code':
          contentHtml += `<pre><code>${section.text}</code></pre>`;
          break;
        case 'list':
          if (section.items && Array.isArray(section.items)) {
            contentHtml += '<ul>';
            section.items.forEach(item => {
              contentHtml += `<li>${item}</li>`;
            });
            contentHtml += '</ul>';
          }
          break;
        case 'blockquote':
          contentHtml += `<blockquote>${section.text}</blockquote>`;
          break;
        default:
          if (section.text) contentHtml += `<p>${section.text}</p>`;
      }
    });
  }

  // Fallback if blog has no detailed content
  if (!contentHtml) {
    contentHtml = '<p>Full content for this post is coming soon. Stay tuned!</p>';
  }

  // Build tags HTML
  let tagsHtml = '';
  if (blog.tags && Array.isArray(blog.tags)) {
    blog.tags.forEach(tag => {
      tagsHtml += `<span class="tag-item">#${tag}</span>`;
    });
  }

  detailsContent.innerHTML = `
    <a href="./index.html" class="back-link" id="back-to-home">
      <ion-icon name="arrow-back-outline"></ion-icon>
      Back to all posts
    </a>

    <div class="blog-details-banner">
      <img src="${blog.image}" alt="${blog.title}">
    </div>

    <div class="blog-details-meta">
      <span class="blog-details-topic">${blog.topic}</span>
      <span class="blog-details-date">
        <ion-icon name="calendar-outline"></ion-icon>
        ${blog.date}
      </span>
      <span class="separator-dot"></span>
      <span class="blog-details-read-time">
        <ion-icon name="time-outline"></ion-icon>
        ${blog.readTime}
      </span>
    </div>

    <h1 class="blog-details-title">${blog.title}</h1>

    <div class="blog-details-author">
      <div class="blog-details-author-img">
        <img src="${blog.authorImage}" alt="${blog.author}">
      </div>
      <div>
        <div class="blog-details-author-name">${blog.author}</div>
        <div class="blog-details-author-role">Web Developer & Blogger</div>
      </div>
    </div>

    <div class="blog-details-body">
      ${contentHtml}
    </div>

    <div class="blog-details-tags">
      <span class="tag-label">Tags:</span>
      ${tagsHtml}
    </div>

    <div class="blog-details-share">
      <span>Share this post:</span>
      <a href="#" class="share-btn" onclick="shareOnTwitter()" aria-label="Share on Twitter">
        <ion-icon name="logo-twitter"></ion-icon>
      </a>
      <a href="#" class="share-btn" onclick="shareOnFacebook()" aria-label="Share on Facebook">
        <ion-icon name="logo-facebook"></ion-icon>
      </a>
      <a href="#" class="share-btn" onclick="copyShareLink()" aria-label="Copy link to clipboard">
        <ion-icon name="link-outline"></ion-icon>
      </a>
    </div>
  `;

  // Scroll to top smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Update URL without reloading
  const url = new URL(window.location);
  url.searchParams.set('post', blog.id);
  window.history.pushState({ postId: blog.id }, '', url);
}

function showHomeView() {
  const detailsPage = document.getElementById('blog-details-page');
  const heroSection = document.querySelector('.hero');
  const mainSection = document.querySelector('.main');

  if (heroSection) heroSection.style.display = '';
  if (mainSection) mainSection.style.display = '';
  if (detailsPage) detailsPage.style.display = 'none';

  // Clean URL
  const url = new URL(window.location);
  url.searchParams.delete('post');
  window.history.pushState({}, '', url);
}

// Share functions
function shareOnTwitter() {
  const title = document.querySelector('.blog-details-title');
  const text = title ? title.textContent : 'Check out this blog post';
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
}

function shareOnFacebook() {
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
}

function copyShareLink() {
  navigator.clipboard.writeText(window.location.href).then(() => {
    alert('Link copied to clipboard!');
  });
}

// Handle all click navigation via event delegation
document.addEventListener('click', function(e) {
  // Handle back to home
  const backLink = e.target.closest('#back-to-home');
  if (backLink) {
    e.preventDefault();
    showHomeView();
    return;
  }

  // Handle blog title links
  const link = e.target.closest('.blog-title-link');
  if (link) {
    e.preventDefault();
    const href = link.getAttribute('href');
    const match = href.match(/[?&]id=(\d+)/);
    if (match) {
      const blogId = parseInt(match[1]);
      const blog = allBlogs.find(b => b.id === blogId);
      if (blog) {
        showBlogDetails(blog);
      }
    }
    return;
  }

  // Handle clicks on blog card (outside of links)
  const card = e.target.closest('.blog-card');
  if (card && !e.target.closest('a')) {
    const blogId = parseInt(card.dataset.id);
    const blog = allBlogs.find(b => b.id === blogId);
    if (blog) {
      showBlogDetails(blog);
    }
  }
});

// Handle browser back/forward
window.addEventListener('popstate', function(e) {
  const params = new URLSearchParams(window.location.search);
  const postId = params.get('post');

  if (postId) {
    const blog = allBlogs.find(b => b.id === parseInt(postId));
    if (blog) {
      showBlogDetails(blog);
    }
  } else {
    showHomeView();
  }
});

// ==========================================
// INIT
// ==========================================

async function initBlog() {
  await fetchBlogs();

  const loadMoreBtn = document.querySelector('.load-more');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', loadMore);
  }

  if (document.getElementById('blog-card-group')) {
    visibleCount = Math.min(initialLoad, allBlogs.length);
    renderBlogCards();

    // Check URL for post parameter
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('post');
    if (postId) {
      const blog = allBlogs.find(b => b.id === parseInt(postId));
      if (blog) {
        showBlogDetails(blog);
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', initBlog);
