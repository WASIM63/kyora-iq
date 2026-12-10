(function () {
  const LIMIT = 10;

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  function profilePictureUrl(fileName) {
    return fileName
      ? `/profilePictures/${fileName}`
      : '/assets/images/users/user-dummy-img.jpg';
  }

  class ReviewsList {
    constructor(container) {
      this.container = container;
      this.consultantId = container.dataset.consultantId;
      this.card = container.closest('.card');
      this.listEl = container.querySelector('.reviews-list');
      this.emptyStateEl = container.querySelector('.reviews-empty-state');
      this.initialLoadingEl = container.querySelector(
        '.reviews-initial-loading',
      );
      this.loadMoreWrap = this.card.querySelector('.reviews-load-more-wrap');
      this.loadMoreBtn = this.card.querySelector('.reviews-load-more-btn');
      this.ratingBadge = this.card.querySelector('.reviews-rating-badge');
      this.template = this.card.querySelector('.review-item-template');

      if (!this.template) {
        console.error(
          'ReviewsList: .review-item-template not found inside .card — check partial markup.',
        );
        return;
      }

      this.page = 1;
      this.totalPages = 1;
      this.loading = false;

      this.loadMoreBtn?.addEventListener('click', () =>
        this.loadPage(this.page + 1),
      );

      this.loadPage(1, true);
    }

    setLoadMoreLoading(isLoading) {
      if (!this.loadMoreBtn) return;
      this.loadMoreBtn.disabled = isLoading;
      this.loadMoreBtn.querySelector('.btn-label').textContent = isLoading
        ? 'Loading...'
        : 'Load More';
      this.loadMoreBtn
        .querySelector('.spinner-border')
        .classList.toggle('d-none', !isLoading);
    }

    async loadPage(page, isInitial = false) {
      if (this.loading) return;
      this.loading = true;

      if (isInitial) {
        this.initialLoadingEl.classList.remove('d-none');
      } else {
        this.setLoadMoreLoading(true);
      }

      try {
        const url = `/admin/reviews/consultants/${this.consultantId}?page=${page}&limit=${LIMIT}&sortBy=createdAt:DESC`;
        const res = await fetch(url, {
          headers: {
            Accept: 'application/json',
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
        });

        if (!res.ok) throw new Error(`Failed to load reviews (${res.status})`);

        const json = await res.json();
        const reviews = json.data || [];
        const meta = json.meta || {};

        this.page = meta.currentPage || page;
        this.totalPages = meta.totalPages || 1;

        if (page === 1 && reviews.length === 0) {
          this.emptyStateEl.classList.remove('d-none');
          this.loadMoreWrap.classList.add('d-none');
        } else {
          this.emptyStateEl.classList.add('d-none');
          this.renderReviews(reviews);
          this.loadMoreWrap.classList.toggle(
            'd-none',
            this.page >= this.totalPages,
          );
        }

        this.updateAverageRating(reviews, meta);
      } catch (err) {
        console.error('Error loading reviews:', err);
        if (isInitial) {
          this.listEl.insertAdjacentHTML(
            'beforeend',
            `<li class="text-danger py-2">Failed to load reviews. Please try again.</li>`,
          );
        }
      } finally {
        this.loading = false;
        this.initialLoadingEl.classList.add('d-none');
        this.setLoadMoreLoading(false);
      }
    }

    renderReviews(reviews) {
      const fragment = document.createDocumentFragment();

      reviews.forEach((review) => {
        const node = this.template.content.cloneNode(true);

        const profilePictureEl = node.querySelector('.review-profilePicture');
        profilePictureEl.src = profilePictureUrl(review.userProfileImage);
        profilePictureEl.alt = review.userName || 'User';

        node.querySelector('.review-user-name').textContent =
          review.userName || 'Anonymous';
        node.querySelector('.review-rating-value').textContent =
          review.ratings ?? 0;
        node.querySelector('.review-date').textContent = formatDate(
          review.createdAt,
        );
        node.querySelector('.review-comment').textContent = review.review || '';

        fragment.appendChild(node);
      });

      this.listEl.appendChild(fragment);
    }

    updateAverageRating(reviews, meta) {
      // Optional: if your API later returns an aggregate average rating in `meta`,
      // wire it here.
      if (this.page === 1 && meta.averageRating != null && this.ratingBadge) {
        this.ratingBadge.innerHTML = `<i class="ri-star-fill align-bottom"></i> ${meta.averageRating} / 5.0`;
      }
    }
  }

  function initAll() {
    document.querySelectorAll('.reviews-scroll-container').forEach((el) => {
      if (el.dataset.initialized) return;
      el.dataset.initialized = 'true';
      new ReviewsList(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
