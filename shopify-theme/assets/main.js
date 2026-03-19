/* ============================================
   Lua Mae Jewelry — Shopify Theme JS
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
  // --- Mobile Menu Toggle ---
  var menuToggle = document.getElementById('menuToggle');
  var mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      mainNav.classList.toggle('open');
      this.classList.toggle('active');
    });
  }
});

// --- Product Gallery ---
function changeImage(thumbEl, src) {
  var mainImage = document.getElementById('mainImage');
  if (mainImage) {
    mainImage.src = src;
    mainImage.alt = thumbEl.querySelector('img').alt;
  }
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

document.addEventListener('click', function (e) {
  if (e.target.classList.contains('hint-modal-overlay')) {
    closeHintModal();
  }
});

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
        var ta = document.createElement('textarea');
        ta.value = pageURL;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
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
  var items = document.querySelectorAll('.gallery-item img');
  lightboxImages = [];
  items.forEach(function (img) { lightboxImages.push(img.src); });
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

document.addEventListener('click', function (e) {
  if (e.target.id === 'lightbox') closeLightbox();
});

document.addEventListener('keydown', function (e) {
  var lightbox = document.getElementById('lightbox');
  if (!lightbox || !lightbox.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextLightbox();
  if (e.key === 'ArrowLeft') prevLightbox();
});

// --- Product Recommendations (fetch on product pages) ---
document.addEventListener('DOMContentLoaded', function () {
  var recSection = document.querySelector('[data-section-id] .products-grid');
  var productId = document.querySelector('[data-product-id]');
  // Shopify handles recommendations via section rendering API automatically
});
