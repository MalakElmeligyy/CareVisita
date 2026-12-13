import apiRequest from './client'

export function getMyReviews() {
  return apiRequest('/reviews/me')
}

export function submitReview(data) {
  return apiRequest('/reviews', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateReview(reviewId, data) {
  return apiRequest(`/reviews/${reviewId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteReview(reviewId) {
  return apiRequest(`/reviews/${reviewId}`, { method: 'DELETE' })
}
