// FAQ text supplied by the client (Fiverr chat, Dec 23, 2026). Use it as written.
// `hidden: true` means the answer describes a feature that is NOT yet agreed; do not render it.

export const faqs = [
  {
    q: 'What is Pets on the Runway?',
    a: 'Pets on the Runway is a pet transportation service that connects pets with their new families through experienced flight nanny transportation. Our goal is to make pet travel convenient, personal, and stress-free for breeders and customers.',
  },
  {
    q: 'How does your pet transportation service work?',
    a: "The process starts when you submit a booking request with your pet's information and travel destinations. We review your request, provide a quote, coordinate transportation arrangements, and work with a flight nanny to arrange the journey. The pet is handed over to the receiving customer at the destination airport.",
  },
  {
    q: 'Will my pet travel inside the airplane cabin?',
    a: 'Our service is designed around in-cabin pet transportation with a personal flight nanny. All travel arrangements are subject to airline policies, pet eligibility, carrier requirements, and flight availability.',
  },
  {
    q: 'Where do you transport pets?',
    a: 'We aim to provide nationwide pet transportation throughout the United States. Availability depends on the requested airports, airline routes, flight options, and scheduling. Contact us to check your specific route.',
  },
  {
    q: 'Who can book transportation?',
    a: 'Breeders, pet owners, buyers, and individuals arranging transportation for a pet can submit a request through our website.',
  },
  {
    q: 'How do I get a transportation quote?',
    a: "Complete our online booking request form with your pet's information, pickup airport, destination airport, and preferred travel date. Our team will review your request and contact you with pricing and availability.",
  },
  {
    q: 'Is a deposit required to book?',
    a: "Yes. A $250 nonrefundable booking fee is required per breeder booking, regardless of the number of pets included. Any exception or refund is at the company's discretion under the booking agreement.",
  },
  {
    q: 'What does standby flying mean?',
    a: 'Our flight nannies may travel using airline standby benefits. This means boarding depends on available seats. If a flight is full, the nanny may need to wait for another available flight or make alternative arrangements.',
  },
  {
    q: 'Are flight times guaranteed?',
    a: 'No. Standby travel is subject to airline availability. Original departure and arrival times may change due to full flights, delays, cancellations, weather, or other airline circumstances. We communicate updates and coordinate schedule changes with customers and breeders.',
  },
  {
    q: 'What happens if my pet cannot travel on the originally planned flight?',
    a: 'Our team will communicate the situation and coordinate the next available travel arrangements. The revised schedule will depend on airline availability and the circumstances of the delay.',
  },
  {
    q: 'What should I prepare before my pet travels?',
    a: 'Customers and breeders should provide accurate pet information, appropriate travel documentation, and an airline-compliant carrier when required. Our team will explain the preparation requirements for the specific journey before transportation.',
  },
  {
    q: 'Does my pet need veterinary paperwork?',
    a: 'Requirements depend on the pet, airline, destination, and applicable travel regulations. Customers should have their veterinarian confirm any required health records, certificates, vaccinations, or other documentation before travel.',
  },
  {
    q: 'Who transports my pet?',
    a: 'Your pet is accompanied by a flight nanny responsible for supervising and caring for the pet throughout the arranged journey. Our goal is to provide personal attention and a comfortable transportation experience.',
  },
  {
    q: 'Can I receive pictures during transportation?',
    a: "Yes. We want customers to feel connected throughout their pet's journey. Our service aims to provide communication and photo updates during transportation, subject to the arrangements made for each booking.",
  },
  {
    q: 'Do you work with breeders?',
    a: 'Absolutely! We welcome breeder partnerships and work with breeders who need dependable transportation arrangements for their customers. Breeders can submit an application through our website to discuss ongoing transportation needs.',
  },
  {
    q: 'What is the Pets on the Runway Pet Traveler Passport?',
    a: "Our Pet Traveler Passport is a personalized digital keepsake created for pets with eligible confirmed bookings. It features the pet's photograph, name, date of birth, pickup airport, destination airport, and unique booking reference. Customers can download and share their pet's passport. The passport is a commemorative company document, not an airline ticket or government-issued travel document.",
    hidden: true, // Pet Passport is not agreed yet (see docs/scope-update-dec23.md)
  },
  {
    q: 'How experienced are your flight nannies?',
    a: 'Our flight nanny has been USDA-licensed and transporting pets by air since 2023. We are committed to providing responsible, attentive pet transportation. Credential details can be provided upon request.',
  },
  {
    q: 'How can I become a flight nanny?',
    a: 'Interested applicants can complete the Flight Nanny Application on our website. We review applications, travel experience, availability, and relevant qualifications.',
  },
  {
    q: 'How can I contact Pets on the Runway?',
    a: 'You can reach us through our website\u2019s contact form or email us at petsontherunway@yahoo.com.',
  },
  {
    q: 'How does payment work?',
    a: "A $250 nonrefundable booking deposit is required to arrange your pet's transportation. The deposit applies per breeder booking, regardless of the number of pets included.\n\nThe remaining balance is due when your pet arrives at the destination and is handed over. Payment must be made directly to the designated Pets on the Runway flight nanny.\n\nCustomers will receive their individual transportation quote and payment instructions before their booking is finalized.",
  },
  {
    q: 'Can I choose between air and ground transportation?',
    a: 'Yes! Pets on the Runway offers customers the option to request in-cabin air transportation with a flight nanny or ground transportation by vehicle. Availability and pricing depend on the pickup location, destination, distance, and scheduling.',
  },
  {
    q: 'Can I request a flight nanny to fly with a confirmed airline ticket instead of standby?',
    a: 'Yes! Customers can request a confirmed airline ticket for their designated flight nanny instead of standby travel. This option may provide more predictable scheduling but will generally cost more. The additional airline ticket expense will be included in your personalized quote.',
  },
];

export const visibleFaqs = faqs.filter((f) => !f.hidden);
