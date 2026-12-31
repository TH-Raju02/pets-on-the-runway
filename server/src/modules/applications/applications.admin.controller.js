import Breeder from './breeder.model.js';
import Nanny from './nanny.model.js';
import { APPLICATION_STATUSES } from '../../config/constants.js';
import { HttpError } from '../../shared/utils/httpError.js';
import { Validator } from '../../shared/utils/validate.js';
import { paged, orSearch, safeId } from '../../shared/utils/listing.js';
import { BREEDER_SEARCH, NANNY_SEARCH } from './applications.query.js';

function applicationHandlers(Model, searchFields, label) {
  return {
    list: async (req, res) => {
      const filter = orSearch(req.query, searchFields);
      if (APPLICATION_STATUSES.includes(req.query.status)) filter.status = req.query.status;
      res.json(await paged(Model, filter, req.query, ['createdAt', 'updatedAt', 'status', 'reference']));
    },
    get: async (req, res) => {
      const doc = await Model.findById(safeId(req.params.id));
      if (!doc) throw new HttpError(404, `${label} not found`);
      res.json(doc.toJSON());
    },
    patch: async (req, res) => {
      const doc = await Model.findById(safeId(req.params.id));
      if (!doc) throw new HttpError(404, `${label} not found`);
      const v = new Validator(req.body);
      const status = v.oneOf(v.body, 'status', APPLICATION_STATUSES, { label: 'Status', required: false });
      const notes = v.body.adminNotes === undefined ? undefined : v.str(v.body, 'adminNotes', { label: 'Admin notes', required: false, max: 5000 });
      v.done();
      if (status) doc.status = status;
      if (notes !== undefined) doc.adminNotes = notes;
      await doc.save();
      res.json(doc.toJSON());
    },
  };
}

export const breeders = applicationHandlers(Breeder, BREEDER_SEARCH, 'Breeder application');
export const nannies = applicationHandlers(Nanny, NANNY_SEARCH, 'Nanny application');
