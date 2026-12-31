import { APPLICATION_STATUSES } from '../../config/constants.js';
import { orSearch } from '../../shared/utils/listing.js';
import { day } from '../../shared/utils/csv.js';

export const BREEDER_SEARCH = ['reference', 'businessName', 'contactName', 'email', 'phone', 'pickupLocations', 'websiteOrSocial'];
export const NANNY_SEARCH = ['reference', 'fullName', 'email', 'phone', 'homeAirport'];

export const appFilter = (q, fields) => {
  const filter = orSearch(q, fields);
  if (APPLICATION_STATUSES.includes(q.status)) filter.status = q.status;
  return filter;
};

export const appCols = [
  { header: 'Reference', value: (a) => a.reference },
  { header: 'Submitted', value: (a) => day(a.createdAt) },
  { header: 'Status', value: (a) => a.status },
];
