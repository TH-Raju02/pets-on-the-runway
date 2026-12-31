import { asyncHandler as h } from '../../shared/utils/httpError.js';
import * as content from './content.controller.js';

export function publicRoutes(r) {
  r.get('/content', h(content.publicContent));
  r.get('/reviews/:id/photo', h(content.publicReviewPhoto));
}
export function adminRoutes(a) {
  a.get('/content/:key', h(content.getContent));
  a.put('/content/:key', h(content.putContent));
  a.get('/faqs', h(content.listFaqs));
  a.post('/faqs', h(content.createFaq));
  a.post('/faqs/reorder', h(content.reorderFaqs));
  a.patch('/faqs/:id', h(content.patchFaq));
  a.delete('/faqs/:id', h(content.deleteFaq));
  a.get('/reviews', h(content.listReviews));
  a.post('/reviews', h(content.createReview));
  a.get('/reviews/:id/photo', h(content.adminReviewPhoto));
  a.patch('/reviews/:id', h(content.patchReview));
  a.delete('/reviews/:id', h(content.deleteReview));
}
