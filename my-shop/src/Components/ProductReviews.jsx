import { useState } from 'react';

function ProductReviews({
  productId,
  productReviews,
  reviewCount,
  currentUser,
  isAdmin,
  onOpenAuth,
  onAddReview,
  onDeleteReview
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const ratingLabels = {
    1: 'Ужасно',
    2: 'Плохо',
    3: 'Нормально',
    4: 'Хорошо',
    5: 'Отлично!'
  };

  const activeRating = hoverRating || rating;

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim() || !currentUser) return;

    onAddReview({
      productId,
      userId: currentUser.id,
      userName: currentUser.displayName || currentUser.login,
      userAvatar: currentUser.avatar || '👤',
      rating,
      comment: comment.trim()
    });

    setComment('');
    setRating(5);
    setHoverRating(0);
  };

  return (
    <div className="reviews-section">
      <h2 className="reviews-heading">
        Отзывы покупателей {reviewCount > 0 && `(${reviewCount})`}
      </h2>

      {currentUser ? (
        <form onSubmit={handleReviewSubmit} className="review-form">
          <div className="review-form-top">
            <div className="review-author-preview">
              <span>{currentUser.avatar}</span>
              <span>Отзыв от имени: <strong>{currentUser.displayName}</strong></span>
            </div>

            <div className="star-picker-wrapper">
              <div
                className="star-picker"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    type="button"
                    key={starValue}
                    className={`star-pick-btn ${starValue <= activeRating ? 'active' : ''}`}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onClick={() => setRating(starValue)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <span className="rating-text-badge">
                {activeRating} из 5 · {ratingLabels[activeRating]}
              </span>
            </div>
          </div>

          <textarea
            className="review-textarea"
            placeholder="Поделитесь впечатлениями о товаре..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
          />

          <button type="submit" className="review-submit-btn">
            Опубликовать отзыв
          </button>
        </form>
      ) : (
        <div className="review-guest-banner">
          <span>Чтобы оставить отзыв и поставить оценку, нужно войти в аккаунт.</span>
          <button type="button" className="review-login-btn" onClick={onOpenAuth}>
            Войти
          </button>
        </div>
      )}

      <div className="reviews-list">
        {productReviews.length === 0 ? (
          <p className="no-reviews-msg">На этот товар пока нет отзывов. Станьте первым!</p>
        ) : (
          productReviews.map((rev) => {
            const dateStr = new Date(rev.createdAt).toLocaleDateString('ru-RU', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            });

            return (
              <div key={rev.id} className="review-card">
                <div className="review-card-header">
                  <div className="review-user">
                    <div className="review-avatar">{rev.userAvatar || '👤'}</div>
                    <div>
                      <div className="review-username">{rev.userName}</div>
                      <div className="review-date">{dateStr}</div>
                    </div>
                  </div>

                  <div className="review-right-side">
                    <div className="review-stars">
                      {'★'.repeat(rev.rating)}
                      <span className="empty-stars">{'★'.repeat(5 - rev.rating)}</span>
                    </div>

                    {isAdmin && (
                      <button
                        className="delete-review-btn"
                        title="Удалить отзыв"
                        onClick={() => onDeleteReview(rev.id)}
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>

                <p className="review-comment">{rev.comment}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ProductReviews;
