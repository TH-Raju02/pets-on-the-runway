export const BOOKING_STATUSES = ['New Request', 'Contacted', 'Quote Sent', 'Awaiting Confirmation', 'Deposit Received', 'Booked', 'Completed', 'Cancelled'];
export const APPLICATION_STATUSES = ['New', 'In Review', 'Approved', 'Declined'];
export const TRANSPORT_METHODS = ['Air', 'Ground'];
export const FLIGHT_OPTIONS = ['Standby', 'Confirmed Ticket'];

export const STATUS_COLORS = {
  'New Request': ['#E3F3FC', '#145C8A'],
  Contacted: ['#EDE7F8', '#4B3590'],
  'Quote Sent': ['#E0F2F1', '#136B63'],
  'Awaiting Confirmation': ['#FFF3CC', '#7A5A00'],
  'Deposit Received': ['#FDEBD6', '#9A4F0B'],
  Booked: ['#DDF3E8', '#17724B'],
  Completed: ['#D5E3EE', '#0F2A43'],
  Cancelled: ['#FBE1E1', '#A12B2B'],
  New: ['#E3F3FC', '#145C8A'],
  'In Review': ['#FFF3CC', '#7A5A00'],
  Approved: ['#DDF3E8', '#17724B'],
  Declined: ['#FBE1E1', '#A12B2B'],
};

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
