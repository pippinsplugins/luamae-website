/* ============================================
   Lua Mae Jewelry — Main JavaScript
   ============================================ */

// --- Mobile Menu Toggle ---
document.addEventListener('DOMContentLoaded', function () {
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      mainNav.classList.toggle('open');
      // Animate hamburger
      this.classList.toggle('active');
    });
  }

  // --- Shop Category Filters ---
  initShopFilters();

  // --- URL-based category filtering ---
  applyURLFilter();
});

// --- Shop Filters ---
function initShopFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card[data-category]');

  if (!filterBtns.length) return;

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const category = this.getAttribute('data-category');

      // Update active state
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');

      // Filter products
      filterProducts(category, productCards);
    });
  });
}

function filterProducts(category, cards) {
  cards.forEach(function (card) {
    if (category === 'all' || card.getAttribute('data-category') === category) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

function applyURLFilter() {
  var params = new URLSearchParams(window.location.search);
  var category = params.get('category');
  if (!category) return;

  var filterBtns = document.querySelectorAll('.filter-btn');
  var productCards = document.querySelectorAll('.product-card[data-category]');

  filterBtns.forEach(function (btn) {
    btn.classList.remove('active');
    if (btn.getAttribute('data-category') === category) {
      btn.classList.add('active');
    }
  });

  filterProducts(category, productCards);
}

// --- Product Gallery (Product Detail Page) ---
function changeImage(thumbEl, src) {
  var mainImage = document.getElementById('mainImage');
  if (mainImage) {
    mainImage.src = src;
    mainImage.alt = thumbEl.querySelector('img').alt;
  }

  // Update active thumb
  var thumbs = document.querySelectorAll('.product-gallery-thumbs .thumb');
  thumbs.forEach(function (t) { t.classList.remove('active'); });
  thumbEl.classList.add('active');
}

// --- Drop a Hint Modal ---
function openHintModal() {
  var modal = document.getElementById('hintModal');
  if (modal) modal.classList.add('active');
}

function closeHintModal() {
  var modal = document.getElementById('hintModal');
  if (modal) modal.classList.remove('active');
}

// Close modal on overlay click
document.addEventListener('click', function (e) {
  if (e.target.classList.contains('hint-modal-overlay')) {
    closeHintModal();
  }
});

// --- Share via Drop a Hint ---
function shareVia(method) {
  var pageTitle = document.title;
  var pageURL = window.location.href;
  var message = "I've been eyeing this from Lua Mae Jewelry! " + pageTitle + " — " + pageURL;

  switch (method) {
    case 'email':
      window.location.href = 'mailto:?subject=' +
        encodeURIComponent('A hint from someone special...') +
        '&body=' + encodeURIComponent(message);
      break;

    case 'sms':
      window.location.href = 'sms:?body=' + encodeURIComponent(message);
      break;

    case 'whatsapp':
      window.open('https://wa.me/?text=' + encodeURIComponent(message), '_blank');
      break;

    case 'copy':
      if (navigator.clipboard) {
        navigator.clipboard.writeText(pageURL).then(function () {
          alert('Link copied to clipboard!');
        });
      } else {
        // Fallback
        var textArea = document.createElement('textarea');
        textArea.value = pageURL;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Link copied to clipboard!');
      }
      break;
  }

  closeHintModal();
}

// --- Portfolio Lightbox ---
var lightboxImages = [];
var lightboxIndex = 0;

function openLightbox(index) {
  // Collect all gallery images
  var items = document.querySelectorAll('.gallery-item img');
  lightboxImages = [];
  items.forEach(function (img) {
    lightboxImages.push(img.src);
  });

  lightboxIndex = index;
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightboxImage');

  if (lightbox && lightboxImage) {
    lightboxImage.src = lightboxImages[lightboxIndex];
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function nextLightbox() {
  lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
  document.getElementById('lightboxImage').src = lightboxImages[lightboxIndex];
}

function prevLightbox() {
  lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
  document.getElementById('lightboxImage').src = lightboxImages[lightboxIndex];
}

// Close lightbox on overlay click
document.addEventListener('click', function (e) {
  if (e.target.id === 'lightbox') {
    closeLightbox();
  }
});

// Keyboard navigation for lightbox
document.addEventListener('keydown', function (e) {
  var lightbox = document.getElementById('lightbox');
  if (!lightbox || !lightbox.classList.contains('active')) return;

  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextLightbox();
  if (e.key === 'ArrowLeft') prevLightbox();
});

// --- Contact Form Handler ---
function handleSubmit(e) {
  e.preventDefault();

  var form = e.target;
  var formData = new FormData(form);
  var data = {};
  formData.forEach(function (value, key) {
    data[key] = value;
  });

  // In production, this would POST to a server or service like Formspree
  alert('Thank you for your inquiry! I\'ll get back to you within 2–3 business days.');
  form.reset();
}

// --- Smooth scroll for anchor links ---
document.addEventListener('click', function (e) {
  var link = e.target.closest('a[href^="#"]');
  if (!link) return;

  var target = document.querySelector(link.getAttribute('href'));
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  }
});
