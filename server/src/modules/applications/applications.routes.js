import { honeypot } from '../../shared/middleware/protection.js';
import { asyncHandler as h } from '../../shared/utils/httpError.js';
import { fakeReference } from '../../shared/utils/reference.js';
import * as pub from './applications.public.controller.js';
import * as admin from './applications.admin.controller.js';
import { exportBreedersCsv, exportNanniesCsv } from './applications.export.js';

export function publicRoutes(r, { limiter }) {
  r.post('/breeders', limiter, honeypot(fakeReference('BRD')), h(pub.createBreeder));
  r.post('/nannies', limiter, honeypot(fakeReference('NAN')), h(pub.createNanny));
}
export function adminRoutes(a) {
  a.get('/breeders/export.csv', h(exportBreedersCsv));
  a.get('/nannies/export.csv', h(exportNanniesCsv));
  for (const [path, hd] of [['breeders', admin.breeders], ['nannies', admin.nannies]]) {
    a.get(`/${path}`, h(hd.list));
    a.get(`/${path}/:id`, h(hd.get));
    a.patch(`/${path}/:id`, h(hd.patch));
  }
}
