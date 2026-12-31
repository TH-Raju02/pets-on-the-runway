import { asyncHandler as h } from '../../shared/utils/httpError.js';
import * as ctl from './dashboard.controller.js';

export function adminRoutes(a) {
  a.get('/stats', h(ctl.stats));
}
