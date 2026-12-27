// Built-in text, copied from the website (client/src/content/faq.js and
// client/src/app/privacy-terms/page.js). Used when the admin has not saved an override.
// Body format: plain text, blank line = paragraph, "## " heading, "- " bullet.
// The privacy and terms text is a TEMPLATE draft, not reviewed by a lawyer.

export const BUSINESS_EMAIL = 'petsontherunway@yahoo.com';

export const DEFAULT_CONTACT = { email: BUSINESS_EMAIL, phone: '', address: '', hours: '' };

const STANDBY_DISCLAIMER = 'Our flight nannies may travel using airline standby benefits. Flight availability, departure times, arrival times, and delivery schedules can change. Submitting a booking request does not guarantee a confirmed flight or delivery time. Customers and breeders must understand that schedules may change because of standby travel and airline delays.';

const PAYMENT_TERMS = "A $250 nonrefundable booking deposit is required per breeder booking, regardless of the number of pets included. The remaining transportation balance is due at the pet's destination upon drop-off and must be paid directly to the designated Pets on the Runway flight nanny. You will receive your individual transportation quote and payment instructions before your booking is finalized.";

export const DEFAULT_PRIVACY = {
  title: 'Privacy Policy',
  body: [
    '## Information we collect',
    'When you submit a booking request, an application or a contact message, we collect the details you enter: your name, email address, phone number, information about your pet or pets, travel details, and any notes you add. For applications we also collect the business, experience and availability information you provide.',
    '## How we use it',
    'We use your information to review and respond to your request, prepare quotes, coordinate transportation, and contact you about your booking or application. We may also use it to keep records of our business.',
    '## Sharing',
    'We share information only as needed to arrange your transportation, for example with the flight nanny or driver assigned to your booking, or where required by law. We do not sell your personal information.',
    '## Payments',
    'This website does not take online payments. Payment arrangements are explained in your quote and payment instructions.',
    '## Retention and your choices',
    `We keep submissions for as long as needed to handle your request and for our records. To ask about, correct or delete your information, email ${BUSINESS_EMAIL}.`,
    '## Security',
    'We take reasonable steps to protect the information you send us, but no method of transmission over the internet is completely secure.',
  ].join('\n\n'),
};

export const DEFAULT_TERMS = {
  title: 'Terms of Service',
  body: [
    '## Booking requests',
    'Submitting a booking request is not a confirmed booking. Your booking is finalized only after we send you a quote and payment instructions and the booking deposit is paid.',
    '## Standby travel and schedules',
    STANDBY_DISCLAIMER,
    '## Payment terms',
    PAYMENT_TERMS,
    '## Customer responsibilities',
    'You agree to give accurate information about your pet, to use an airline-compliant carrier when required, and to have your veterinarian confirm any health records, certificates or vaccinations required for travel. Requirements depend on the pet, airline, destination and applicable regulations.',
    '## Availability',
    'Air and ground transportation depend on route and scheduling, airline policies and pet eligibility. We may decline or reschedule a request where we cannot arrange safe transportation.',
    '## Contact',
    `Questions about these terms: ${BUSINESS_EMAIL}.`,
  ].join('\n\n'),
};

// Items marked hidden in the website file (Pet Passport, not agreed) are left out.
export const DEFAULT_FAQS = [
  {
    question: 'What is Pets on the Runway?',
    answer: 'Pets on the Runway is a pet transportation service that connects pets with their new families through experienced flight nanny transportation. Our goal is to make pet travel convenient, personal, and stress-free for breeders and customers.',
  },
  {
    question: 'How does your pet transportation service work?',
    answer: "The process starts when you submit a booking request with your pet's information and travel destinations. We review your request, provide a quote, coordinate transportation arrangements, and work with a flight nanny to arrange the journey. The pet is handed over to the receiving customer at the destination airport.",
  },
  {
    question: 'Will my pet travel inside the airplane cabin?',
    answer: 'Our service is designed around in-cabin pet transportation with a personal flight nanny. All travel arrangements are subject to airline policies, pet eligibility, carrier requirements, and flight availability.',
  },
  {
    question: 'Where do you transport pets?',
    answer: 'We aim to provide nationwide pet transportation throughout the United States. Availability depends on the requested airports, airline routes, flight options, and scheduling. Contact us to check your specific route.',
  },
  {
    question: 'Who can book transportation?',
    answer: 'Breeders, pet owners, buyers, and individuals arranging transportation for a pet can submit a request through our website.',
  },
  {
    question: 'How do I get a transportation quote?',
    answer: "Complete our online booking request form with your pet's information, pickup airport, destination airport, and preferred travel date. Our team will review your request and contact you with pricing and availability.",
  },
  {
    question: 'Is a deposit required to book?',
    answer: "Yes. A $250 nonrefundable booking fee is required per breeder booking, regardless of the number of pets included. Any exception or refund is at the company's discretion under the booking agreement.",
  },
  {
    question: 'What does standby flying mean?',
    answer: 'Our flight nannies may travel using airline standby benefits. This means boarding depends on available seats. If a flight is full, the nanny may need to wait for another available flight or make alternative arrangements.',
  },
  {
    question: 'Are flight times guaranteed?',
    answer: 'No. Standby travel is subject to airline availability. Original departure and arrival times may change due to full flights, delays, cancellations, weather, or other airline circumstances. We communicate updates and coordinate schedule changes with customers and breeders.',
  },
  {
    question: 'What happens if my pet cannot travel on the originally planned flight?',
    answer: 'Our team will communicate the situation and coordinate the next available travel arrangements. The revised schedule will depend on airline availability and the circumstances of the delay.',
  },
  {
    question: 'What should I prepare before my pet travels?',
    answer: 'Customers and breeders should provide accurate pet information, appropriate travel documentation, and an airline-compliant carrier when required. Our team will explain the preparation requirements for the specific journey before transportation.',
  },
  {
    question: 'Does my pet need veterinary paperwork?',
    answer: 'Requirements depend on the pet, airline, destination, and applicable travel regulations. Customers should have their veterinarian confirm any required health records, certificates, vaccinations, or other documentation before travel.',
  },
  {
    question: 'Who transports my pet?',
    answer: 'Your pet is accompanied by a flight nanny responsible for supervising and caring for the pet throughout the arranged journey. Our goal is to provide personal attention and a comfortable transportation experience.',
  },
  {
    question: 'Can I receive pictures during transportation?',
    answer: "Yes. We want customers to feel connected throughout their pet's journey. Our service aims to provide communication and photo updates during transportation, subject to the arrangements made for each booking.",
  },
  {
    question: 'Do you work with breeders?',
    answer: 'Absolutely! We welcome breeder partnerships and work with breeders who need dependable transportation arrangements for their customers. Breeders can submit an application through our website to discuss ongoing transportation needs.',
  },
  {
    question: 'How experienced are your flight nannies?',
    answer: 'Our flight nanny has been USDA-licensed and transporting pets by air since 2023. We are committed to providing responsible, attentive pet transportation. Credential details can be provided upon request.',
  },
  {
    question: 'How can I become a flight nanny?',
    answer: 'Interested applicants can complete the Flight Nanny Application on our website. We review applications, travel experience, availability, and relevant qualifications.',
  },
  {
    question: 'How can I contact Pets on the Runway?',
    answer: `You can reach us through our website\u2019s contact form or email us at ${BUSINESS_EMAIL}.`,
  },
  {
    question: 'How does payment work?',
    answer: "A $250 nonrefundable booking deposit is required to arrange your pet's transportation. The deposit applies per breeder booking, regardless of the number of pets included.\n\nThe remaining balance is due when your pet arrives at the destination and is handed over. Payment must be made directly to the designated Pets on the Runway flight nanny.\n\nCustomers will receive their individual transportation quote and payment instructions before their booking is finalized.",
  },
  {
    question: 'Can I choose between air and ground transportation?',
    answer: 'Yes! Pets on the Runway offers customers the option to request in-cabin air transportation with a flight nanny or ground transportation by vehicle. Availability and pricing depend on the pickup location, destination, distance, and scheduling.',
  },
  {
    question: 'Can I request a flight nanny to fly with a confirmed airline ticket instead of standby?',
    answer: 'Yes! Customers can request a confirmed airline ticket for their designated flight nanny instead of standby travel. This option may provide more predictable scheduling but will generally cost more. The additional airline ticket expense will be included in your personalized quote.',
  },
];
