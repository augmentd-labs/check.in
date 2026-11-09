export type Company = {
  id: string
  name: string
  slug: string
  initials: string
  city: string
  color: string
  email: string
  phone: string
  headline: string
  description: string
  image: string
  published: boolean
}
export type Apartment = {
  id: string
  companyId: string
  name: string
  slug: string
  address: string
  city: string
  image: string
  bedrooms: number
  guests: number
  floor: string
  price: number
  status: 'published' | 'draft'
  arrival: string
  parking: string
  checkin: string
  checkout: string
}
export type WorkspaceData = { companies: Company[]; apartments: Apartment[] }
export const initialWorkspace: WorkspaceData = {
  companies: [
    {
      id: 'atlas-apartments',
      name: 'Atlas Apartments',
      slug: 'atlas-apartments',
      initials: 'AA',
      city: 'Bratislava, Slovakia',
      color: '#526358',
      email: 'hello@atlas-apartments.example',
      phone: '',
      headline: 'A different view of Bratislava.',
      description:
        'Thoughtfully designed apartments. Beautiful city views. A little more room to feel at home. Discover your own corner of Bratislava with Atlas Apartments.',
      image: '/images/apartment-1.webp',
      published: true,
    },
    {
      id: 'haven',
      name: 'Haven Stays',
      slug: 'haven-stays',
      initials: 'HS',
      city: 'Vienna, Austria',
      color: '#8b6855',
      email: 'hello@haven.example',
      phone: '',
      headline: 'Find your slow in the city.',
      description:
        'Quiet mornings, considered spaces, and the city on your doorstep. Settle into a stay that feels like you.',
      image: '/images/apartment-3.webp',
      published: true,
    },
    {
      id: 'maison',
      name: 'Maison Living',
      slug: 'maison-living',
      initials: 'ML',
      city: 'Prague, Czechia',
      color: '#66738a',
      email: 'hello@maison.example',
      phone: '',
      headline: 'Make yourself at home in Prague.',
      description:
        'Warm interiors and a thoughtful welcome. A collection of city apartments made for memorable stays.',
      image: '/images/apartment-2.webp',
      published: false,
    },
  ],
  apartments: [
    {
      id: '088',
      companyId: 'atlas-apartments',
      name: 'Sky Park I',
      slug: 'sky-park-i',
      address: 'Čulenova 5',
      city: 'Bratislava',
      image: '/images/apartment-1.webp',
      bedrooms: 1,
      guests: 2,
      floor: '10th',
      price: 120,
      status: 'published',
      arrival:
        'Please stop at the Tower 1 reception on arrival. The team will help you find your way to the apartment. Have your booking confirmation ready.',
      parking:
        'The underground garage entrance is on Čulenova Street. Ask reception for directions to your reserved space and a garage chip.',
      checkin: '16:00',
      checkout: '10:00',
    },
    {
      id: '265',
      companyId: 'atlas-apartments',
      name: 'Sky Park IV',
      slug: 'sky-park-iv',
      address: 'Bottova 1',
      city: 'Bratislava',
      image: '/images/apartment-3.webp',
      bedrooms: 1,
      guests: 4,
      floor: '28th',
      price: 180,
      status: 'published',
      arrival:
        'Head to the Sky Park 4 reception on Bottova Street with your booking confirmation. Reception will help you reach your apartment.',
      parking:
        'Enter the underground garage from Bottova Street. Reception can confirm your assigned space and provide the garage chip.',
      checkin: '16:00',
      checkout: '10:00',
    },
    {
      id: 'panorama',
      companyId: 'atlas-apartments',
      name: 'Panorama City',
      slug: 'panorama-city',
      address: 'Landererova 8',
      city: 'Bratislava',
      image: '/images/apartment-2.webp',
      bedrooms: 1,
      guests: 2,
      floor: '13th',
      price: 120,
      status: 'published',
      arrival:
        'The main reception is inside Panorama City. Contact your host with your arrival time for key collection details.',
      parking:
        'Garage parking is available. Please confirm availability with your host before arrival.',
      checkin: '16:00',
      checkout: '10:00',
    },
    {
      id: 'eurovea',
      companyId: 'atlas-apartments',
      name: 'Eurovea Tower',
      slug: 'eurovea-tower',
      address: 'Pribinova 40',
      city: 'Bratislava',
      image: '/images/apartment-4.webp',
      bedrooms: 2,
      guests: 4,
      floor: '36th',
      price: 220,
      status: 'draft',
      arrival:
        'Arrival instructions are being prepared. Please contact your host before travelling.',
      parking: 'Please ask your host about parking.',
      checkin: '16:00',
      checkout: '10:00',
    },
    {
      id: 'haven-1',
      companyId: 'haven',
      name: 'The Courtyard',
      slug: 'the-courtyard',
      address: 'Lindengasse 12',
      city: 'Vienna',
      image: '/images/apartment-3.webp',
      bedrooms: 1,
      guests: 2,
      floor: '2nd',
      price: 145,
      status: 'published',
      arrival:
        'Let your host know when you plan to arrive. We will meet you at the main entrance and show you around.',
      parking:
        'Public parking is available nearby. Contact your host for local options.',
      checkin: '15:00',
      checkout: '11:00',
    },
    {
      id: 'haven-2',
      companyId: 'haven',
      name: 'Morning Light',
      slug: 'morning-light',
      address: 'Neubaugasse 24',
      city: 'Vienna',
      image: '/images/apartment-4.webp',
      bedrooms: 2,
      guests: 4,
      floor: '3rd',
      price: 165,
      status: 'published',
      arrival:
        'Your host will arrange a personal welcome at the building entrance.',
      parking: 'Ask your host about nearby public garages.',
      checkin: '15:00',
      checkout: '11:00',
    },
    {
      id: 'maison-1',
      companyId: 'maison',
      name: 'Old Town Residence',
      slug: 'old-town-residence',
      address: 'Dlouhá 14',
      city: 'Prague',
      image: '/images/apartment-2.webp',
      bedrooms: 1,
      guests: 2,
      floor: '4th',
      price: 130,
      status: 'draft',
      arrival: 'Arrival instructions are being prepared.',
      parking: 'Please contact your host for parking options.',
      checkin: '15:00',
      checkout: '11:00',
    },
  ],
}
export function companyPath(company: Company) {
  return `/check-in/${company.slug}`
}
export function apartmentPath(company: Company, apartment: Apartment) {
  return `${companyPath(company)}/apartments/${apartment.slug}`
}
export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
