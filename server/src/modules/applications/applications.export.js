import Breeder from './breeder.model.js';
import Nanny from './nanny.model.js';
import { day } from '../../shared/utils/csv.js';
import { sendCsv } from '../../shared/utils/listing.js';
import { BREEDER_SEARCH, NANNY_SEARCH, appFilter, appCols } from './applications.query.js';

export async function exportBreedersCsv(req, res) {
  const rows = await Breeder.find(appFilter(req.query, BREEDER_SEARCH)).sort('-createdAt').limit(10000).lean();
  sendCsv(res, 'breeder-applications', [...appCols,
    { header: 'Business', value: (a) => a.businessName },
    { header: 'Contact', value: (a) => a.contactName },
    { header: 'Email', value: (a) => a.email },
    { header: 'Phone', value: (a) => a.phone },
    { header: 'Website/social', value: (a) => a.websiteOrSocial },
    { header: 'Animals', value: (a) => a.animalTypes.join('; ') },
    { header: 'Volume', value: (a) => a.averageTransportVolume },
    { header: 'Pickup locations', value: (a) => a.pickupLocations },
    { header: 'Frequency', value: (a) => a.transportFrequency },
    { header: 'Notes', value: (a) => a.notes },
    { header: 'Admin notes', value: (a) => a.adminNotes },
  ], rows);
}

export async function exportNanniesCsv(req, res) {
  const rows = await Nanny.find(appFilter(req.query, NANNY_SEARCH)).sort('-createdAt').limit(10000).lean();
  sendCsv(res, 'flight-nanny-applications', [...appCols,
    { header: 'Name', value: (a) => a.fullName },
    { header: 'Email', value: (a) => a.email },
    { header: 'Phone', value: (a) => a.phone },
    { header: 'Home airport', value: (a) => a.homeAirport },
    { header: 'Availability', value: (a) => a.travelAvailability },
    { header: 'Airline experience', value: (a) => a.airlineTravelExperience },
    { header: 'Pet handling experience', value: (a) => a.petHandlingExperience },
    { header: 'Qualifications/references', value: (a) => a.qualificationsOrReferences },
    { header: 'Notes', value: (a) => a.notes },
    { header: 'Admin notes', value: (a) => a.adminNotes },
  ], rows);
}
