/**
 * BCMCL — single source of truth.
 *
 * Every piece of library information the website shows lives in this file.
 * To hand the site over to the real committee, edit the values here: names,
 * fees, phone numbers, seats and content. No component needs to change.
 *
 * Dates that should stay "fresh" during a demo (job closing dates, brief
 * publish dates) use daysFromNow()/daysAgo(). Replace them with fixed ISO
 * strings such as '2027-01-15' once real notifications are entered.
 */

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const DAY = 24 * 60 * 60 * 1000

/** ISO date (yyyy-mm-dd) n days after today, in local time. */
export function daysFromNow(n: number): string {
  const d = new Date(Date.now() + n * DAY)
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}

/** ISO date (yyyy-mm-dd) n days before today. */
export function daysAgo(n: number): string {
  return daysFromNow(-n)
}

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ShiftId = 'morning' | 'afternoon' | 'evening' | 'night' | 'cabin'
export type PlanId = 'single' | 'double' | 'night' | 'cabin'
export type ZoneId = 'hall' | 'cabin' | 'bay'
export type ExamBody = 'WBPSC/WBCS' | 'SSC' | 'RRB' | 'Banking' | 'UPSC'
export type TargetExam = 'WBCS' | 'SSC' | 'RRB' | 'Banking' | 'UPSC' | 'Other'
export type AffairCategory = 'Polity' | 'Economy' | 'West Bengal' | 'National' | 'Science & Tech'

export interface Shift {
  id: ShiftId
  label: string
  hours: string
  /** Short label used on seat-map tabs. */
  tab: string
}

export interface ShiftOption {
  id: string
  label: string
  plan: PlanId
  /** The seat-map shifts this option occupies. A double shift occupies two. */
  covers: ShiftId[]
}

export interface Plan {
  id: PlanId
  name: string
  hours: string
  monthly: number
  summary: string
  includes: string[]
  zones: ZoneId[]
}

export interface AddOn {
  id: 'locker' | 'digest'
  name: string
  monthly: number
  detail: string
}

export interface SeatZone {
  id: ZoneId
  name: string
  prefix: string
  count: number
  description: string
}

export interface Seat {
  id: string
  zone: ZoneId
  number: number
  socket: string
  lamp: boolean
  lockerZone: string
  note?: string
}

export interface CommitteeMember {
  id: string
  name: string
  role: string
  since: number
  profession: string
  vision: string
  /** Optional portrait. Leave empty to show the engraved monogram plate. */
  photo?: string
}

export interface Achiever {
  id: string
  name: string
  exam: string
  post: string
  year: number
  shift: string
  quote: string
  photo?: string
}

export interface CurrentAffair {
  id: string
  title: string
  category: AffairCategory
  exams: string[]
  date: string
  summary: string
  keyFacts: string[]
  source?: string
}

export interface JobOpening {
  id: string
  title: string
  body: ExamBody
  organisation: string
  vacancies: number
  qualification: string
  ageLimit: string
  fee: string
  lastDate: string
  summary: string
  keyDates: { label: string; value: string }[]
  officialSite: string
}

export interface QuizQuestion {
  id: string
  topic: string
  question: string
  options: [string, string, string, string]
  /** Index (0–3) of the correct option. */
  answer: number
  explanation: string
  active: boolean
}

export interface SeedAttempt {
  studentId: string
  name: string
  exam: string
  score: number
  total: number
  attempted: number
  timeTakenSec: number
}

export interface DemoStudent {
  id: string
  password: string
  name: string
  exam: string
  syllabusKey: SyllabusKey
  seat: string
  shift: ShiftId
  shiftLabel: string
  plan: PlanId
  memberSince: string
  feeValidTill: string
  phone: string
  /** Minutes studied on each of the previous days, most recent last. */
  studyHistory: number[]
}

export type SyllabusKey = 'WBCS' | 'WBPSC' | 'SSC CGL' | 'RRB NTPC' | 'IBPS PO' | 'UPSC CSE'

export interface SyllabusGroup {
  title: string
  topics: string[]
}

export interface PyqQuestion {
  q: string
  options: [string, string, string, string]
  answer: number
  note: string
}

export interface PyqPaper {
  id: string
  title: string
  stage: string
  year: number
  questions: PyqQuestion[]
}

/* ------------------------------------------------------------------ */
/* Library                                                             */
/* ------------------------------------------------------------------ */

export const library = {
  name: 'Bidhan Chandra Memorial Competition Library',
  shortName: 'BCMCL',
  established: 2016,
  descriptor: 'A 24×7 self-study reading room for competitive-exam aspirants',
  address: {
    street: 'Purania Talaw, Narsingh Bandh',
    locality: 'Burnpur, Asansol',
    district: 'Paschim Bardhaman',
    state: 'West Bengal',
    pin: '713325',
    full: 'Purania Talaw, Narsingh Bandh, Burnpur, Asansol, West Bengal – 713325',
    landmark: 'Beside the Purania Talaw pond, a short walk from Narsingh Bandh more',
  },
  geo: { lat: 23.676634, lng: 86.9491778 },
  /** Demo contact details. Replace with the library desk's real numbers. */
  phoneDisplay: '+91 90000 00000',
  phoneTel: '+919000000000',
  /**
   * WhatsApp number in international format without "+" (e.g. 919xxxxxxxxx).
   * Left empty in the demo: links then open WhatsApp's contact picker with the
   * message pre-filled, so no stranger is ever messaged by mistake.
   */
  whatsappNumber: '',
  email: 'desk@bcmcl.in',
  timings: {
    headline: 'Open 24×7, all 365 days',
    desk: 'Front desk staffed 7 AM – 9 PM for admissions and fee collection',
    silentHours: 'Silence is kept in every hall, at every hour',
  },
  securityDeposit: 500,
  accessibility: 'Step-free ramp at the main entrance and a ground-floor accessible washroom',
  parking: 'Covered two-wheeler stand and space for four cars inside the gate',
} as const

export const stats = [
  { value: '24×7', label: 'Access, all 365 days' },
  { value: '48', label: 'Ergonomic desks' },
  { value: 'Weekly', label: 'Live 5-minute quizzes' },
  { value: '200 Mbps', label: 'Fibre Wi-Fi' },
] as const

/* ------------------------------------------------------------------ */
/* Shifts, plans, add-ons                                              */
/* ------------------------------------------------------------------ */

export const shifts: Shift[] = [
  { id: 'morning', label: 'Morning', hours: '6 AM – 12 PM', tab: 'Morning 6AM–12PM' },
  { id: 'afternoon', label: 'Afternoon', hours: '12 PM – 6 PM', tab: 'Afternoon 12PM–6PM' },
  { id: 'evening', label: 'Evening', hours: '6 PM – 10 PM', tab: 'Evening 6PM–10PM' },
  { id: 'night', label: 'Night Scholar', hours: '10 PM – 6 AM', tab: 'Night Scholar 10PM–6AM' },
  { id: 'cabin', label: '24×7 Dedicated Cabin', hours: 'Round the clock', tab: '24×7 Dedicated Cabin' },
]

export const shiftOptions: ShiftOption[] = [
  { id: 'morning', label: 'Morning · 6 AM – 12 PM', plan: 'single', covers: ['morning'] },
  { id: 'afternoon', label: 'Afternoon · 12 PM – 6 PM', plan: 'single', covers: ['afternoon'] },
  { id: 'evening', label: 'Evening · 6 PM – 10 PM', plan: 'single', covers: ['evening'] },
  { id: 'morning-afternoon', label: 'Morning + Afternoon · 6 AM – 6 PM', plan: 'double', covers: ['morning', 'afternoon'] },
  { id: 'afternoon-evening', label: 'Afternoon + Evening · 12 PM – 10 PM', plan: 'double', covers: ['afternoon', 'evening'] },
  { id: 'night', label: 'Night Scholar · 10 PM – 6 AM', plan: 'night', covers: ['night'] },
  { id: 'cabin', label: '24×7 Dedicated Cabin · round the clock', plan: 'cabin', covers: ['cabin'] },
]

export const plans: Plan[] = [
  {
    id: 'single',
    name: 'Single Shift',
    hours: '6 hours a day',
    monthly: 650,
    summary: 'One fixed shift — morning, afternoon or evening — at the same desk every day.',
    includes: ['Fixed desk in the Study Hall or Reading Bay', 'Wi-Fi, power socket and RO water', 'Daily newspapers and magazines'],
    zones: ['hall', 'bay'],
  },
  {
    id: 'double',
    name: 'Double Shift',
    hours: '12 hours a day',
    monthly: 1100,
    summary: 'Two back-to-back shifts at one desk, for full-day preparation.',
    includes: ['Same desk across both shifts', 'Priority for window-side desks', 'Weekly quiz and mentor desk access'],
    zones: ['hall', 'bay'],
  },
  {
    id: 'night',
    name: 'Night Scholar',
    hours: '10 PM – 6 AM',
    monthly: 750,
    summary: 'For aspirants who work or attend college by day and study through the night.',
    includes: ['Night warden and CCTV on duty', 'Desk lamp at every night desk', 'Tea and filtered water through the night'],
    zones: ['hall', 'bay'],
  },
  {
    id: 'cabin',
    name: '24×7 Reserved Cabin',
    hours: 'Round the clock',
    monthly: 1650,
    summary: 'A partitioned personal cabin that is yours at any hour, with a lockable shelf.',
    includes: ['Personal cabin with lockable shelf', 'Two power sockets and a desk lamp', 'Come and go at any hour'],
    zones: ['cabin'],
  },
]

export const addOns: AddOn[] = [
  { id: 'locker', name: 'Personal Locker', monthly: 150, detail: 'Steel locker with your own key, for books and a laptop.' },
  { id: 'digest', name: 'Weekly Printed Current Affairs Digest', monthly: 100, detail: 'A 16-page printed digest every Monday, compiled by our mentors.' },
]

/* ------------------------------------------------------------------ */
/* Reading hall seats (48)                                             */
/* ------------------------------------------------------------------ */

export const seatZones: SeatZone[] = [
  {
    id: 'hall',
    name: 'Quiet Study Hall',
    prefix: 'A',
    count: 24,
    description: 'Air-conditioned main hall. Six long desks, four aspirants each, facing the north windows.',
  },
  {
    id: 'cabin',
    name: 'Dedicated Cabin Zone',
    prefix: 'C',
    count: 12,
    description: 'Partitioned personal cabins along the east wall, reserved round the clock.',
  },
  {
    id: 'bay',
    name: 'Reading & Newspaper Bay',
    prefix: 'R',
    count: 12,
    description: 'Daylit bay beside the newspaper racks. Good for revision and reading.',
  },
]

function buildSeats(): Seat[] {
  const seats: Seat[] = []
  for (let n = 1; n <= 24; n++) {
    const row = Math.ceil(n / 4)
    seats.push({
      id: `A${String(n).padStart(2, '0')}`,
      zone: 'hall',
      number: n,
      socket: 'Twin socket under desk',
      lamp: true,
      lockerZone: row <= 3 ? 'Locker bank 1 · west wall' : 'Locker bank 2 · west wall',
      note: row === 1 ? 'Front row, beside the north windows' : n % 4 === 0 || n % 4 === 1 ? 'Aisle seat' : undefined,
    })
  }
  for (let n = 1; n <= 12; n++) {
    seats.push({
      id: `C${String(n).padStart(2, '0')}`,
      zone: 'cabin',
      number: n,
      socket: 'Two sockets + USB charger',
      lamp: true,
      lockerZone: 'Lockable shelf inside the cabin',
      note: n <= 6 ? 'Inner row, beside the main hall' : 'Outer row, along the east wall',
    })
  }
  for (let n = 1; n <= 12; n++) {
    seats.push({
      id: `R${String(n).padStart(2, '0')}`,
      zone: 'bay',
      number: n,
      socket: n % 2 === 0 ? 'Single socket on desk edge' : 'Shared socket strip',
      lamp: n > 6,
      lockerZone: 'Locker bank 3 · near newspaper racks',
      note: n <= 6 ? 'Window bench, natural light' : undefined,
    })
  }
  return seats
}

export const seats: Seat[] = buildSeats()

/**
 * Share of seats already taken in each shift. The seat map spreads these
 * deterministically, so the same seats show as reserved on every visit.
 */
export const baseOccupancy: Record<ShiftId, number> = {
  morning: 0.58,
  afternoon: 0.42,
  evening: 0.66,
  night: 0.34,
  cabin: 0.58,
}

/* ------------------------------------------------------------------ */
/* Founders & Governing Committee (demo names)                         */
/* ------------------------------------------------------------------ */

export const committee: CommitteeMember[] = [
  {
    id: 'founder',
    name: 'Sri Amitabha Mukherjee',
    role: 'Founder',
    since: 2016,
    profession: 'Retired headmaster, Burnpur Riverside School',
    vision:
      'Many bright students of Burnpur had no quiet table at home. We built one for them, and we keep it open all night because ambition does not keep office hours.',
  },
  {
    id: 'president',
    name: 'Dr. Sharmistha Ghosh',
    role: 'President',
    since: 2018,
    profession: 'Physician, Asansol',
    vision:
      'Dr. Bidhan Chandra Roy believed that public service begins with discipline. This library asks the same of its members, and gives them the room to practise it.',
  },
  {
    id: 'secretary',
    name: 'Sri Partha Sarathi Banerjee',
    role: 'Secretary',
    since: 2016,
    profession: 'Chartered accountant',
    vision:
      'Every rupee of fee goes back into desks, lights and books. We publish our accounts to members each year, because trust is the foundation of a public institution.',
  },
  {
    id: 'coordinator',
    name: 'Sri Subhankar Mondal',
    role: 'Chief Coordinator',
    since: 2019,
    profession: 'Former WBCS aspirant, now a school teacher',
    vision:
      'I sat at desk A07 for three years. I know what a power cut at 2 AM before an exam feels like, so our inverter and night warden never take a holiday.',
  },
  {
    id: 'mentor',
    name: 'Prof. Anirban Sen',
    role: 'Academic Mentor',
    since: 2020,
    profession: 'Associate Professor of Political Science',
    vision:
      'Self-study is powerful when it is guided. Our Saturday quizzes and mentor hours keep aspirants honest about what they know and what they only think they know.',
  },
  {
    id: 'treasurer',
    name: 'Smt. Rina Majumdar',
    role: 'Treasurer & Women Members’ Advocate',
    since: 2021,
    profession: 'Bank officer (retd.)',
    vision:
      'A third of our members are young women. Safe access at every hour, well-lit approaches and a dedicated warden are not extras here; they are the rules.',
  },
]

/* ------------------------------------------------------------------ */
/* Wall of Selections (demo achievers)                                 */
/* ------------------------------------------------------------------ */

export const achievers: Achiever[] = [
  {
    id: 'a1',
    name: 'Indranil Sarkar',
    exam: 'UPSC CSE',
    post: 'Indian Revenue Service (IT)',
    year: 2024,
    shift: 'Night Scholar',
    quote: 'Night shift after my day job, four years running. The warden knew my tea order before I did.',
  },
  {
    id: 'a2',
    name: 'Sayantani Ghosh',
    exam: 'WBCS (Exe.)',
    post: 'Group A — WBCS (Executive)',
    year: 2023,
    shift: '24×7 Cabin',
    quote: 'The Saturday quiz exposed my weak areas in Indian economy every single week. That is why I cleared Mains.',
  },
  {
    id: 'a3',
    name: 'Moumita Dutta',
    exam: 'SSC CGL',
    post: 'Assistant Section Officer',
    year: 2024,
    shift: 'Morning',
    quote: 'Same desk, same time, every morning for fourteen months. Routine did what motivation could not.',
  },
  {
    id: 'a4',
    name: 'Arnab Pal',
    exam: 'RRB NTPC',
    post: 'Station Master',
    year: 2023,
    shift: 'Double Shift',
    quote: 'The PYQ binders at the front desk were my real coaching centre.',
  },
  {
    id: 'a5',
    name: 'Sneha Kumari',
    exam: 'IBPS PO',
    post: 'Probationary Officer',
    year: 2025,
    shift: 'Evening',
    quote: 'I came after college every evening. The quiet here is the kind you cannot find at home.',
  },
  {
    id: 'a6',
    name: 'Tanmoy Roy',
    exam: 'WBPSC Clerkship',
    post: 'Lower Division Assistant',
    year: 2022,
    shift: 'Afternoon',
    quote: 'Mentor hours on Sundays helped me plan my Bengali descriptive paper properly.',
  },
  {
    id: 'a7',
    name: 'Md. Imran Ansari',
    exam: 'SSC CHSL',
    post: 'Lower Division Clerk',
    year: 2023,
    shift: 'Morning',
    quote: 'Fast Wi-Fi meant every mock test ran without a single drop. Small thing, big difference.',
  },
  {
    id: 'a8',
    name: 'Puja Mahato',
    exam: 'RRB NTPC',
    post: 'Commercial cum Ticket Clerk',
    year: 2025,
    shift: 'Reading Bay',
    quote: 'The newspaper bay made reading The Hindu a habit, not a chore.',
  },
]

/* ------------------------------------------------------------------ */
/* Current affairs briefs                                              */
/* ------------------------------------------------------------------ */

export const currentAffairs: CurrentAffair[] = [
  {
    id: 'ca-cji',
    title: 'Justice Surya Kant takes oath as the 53rd Chief Justice of India',
    category: 'Polity',
    exams: ['WBCS', 'UPSC', 'SSC'],
    date: daysAgo(1),
    summary:
      'Justice Surya Kant was sworn in as the 53rd Chief Justice of India on 24 November 2025, succeeding Justice B. R. Gavai. Revise the appointment process and tenure rules alongside.',
    keyFacts: [
      'The CJI is appointed by the President under Article 124(2).',
      'Supreme Court judges retire at 65 years.',
      'The senior-most judge convention guides the choice of CJI.',
    ],
    source: 'Press Information Bureau',
  },
  {
    id: 'ca-vp',
    title: 'C. P. Radhakrishnan elected 15th Vice-President of India',
    category: 'Polity',
    exams: ['WBCS', 'SSC', 'RRB', 'UPSC'],
    date: daysAgo(2),
    summary:
      'C. P. Radhakrishnan was elected Vice-President in September 2025. As Vice-President he is also the ex-officio Chairman of the Rajya Sabha.',
    keyFacts: [
      'Articles 63–71 deal with the Vice-President.',
      'Elected by an electoral college of members of both Houses of Parliament.',
      'Term of office is five years.',
    ],
    source: 'Election Commission of India',
  },
  {
    id: 'ca-gst',
    title: 'GST moves to a two-slab structure of 5% and 18%',
    category: 'Economy',
    exams: ['Banking', 'SSC', 'WBCS', 'UPSC'],
    date: daysAgo(3),
    summary:
      'The GST Council at its 56th meeting approved rate rationalisation: most goods and services now fall under 5% or 18%, with a special 40% rate for sin and luxury goods. The new rates took effect on 22 September 2025.',
    keyFacts: [
      'GST was introduced on 1 July 2017 by the 101st Constitutional Amendment.',
      'The GST Council is constituted under Article 279A.',
      'The Union Finance Minister chairs the Council.',
    ],
    source: 'GST Council',
  },
  {
    id: 'ca-census',
    title: 'Census 2027 will be India’s first digital census, with caste enumeration',
    category: 'National',
    exams: ['WBCS', 'UPSC', 'SSC', 'RRB'],
    date: daysAgo(4),
    summary:
      'The reference date for Census 2027 is 1 March 2027; for snow-bound areas of Ladakh, Jammu & Kashmir, Himachal Pradesh and Uttarakhand it is 1 October 2026. Enumerators will collect data on mobile apps.',
    keyFacts: [
      'Census is a Union List subject (Entry 69, Seventh Schedule).',
      'Conducted under the Census Act, 1948.',
      'The last census was held in 2011.',
    ],
    source: 'Office of the Registrar General of India',
  },
  {
    id: 'ca-nisar',
    title: 'NISAR, the joint ISRO–NASA radar satellite, is in orbit',
    category: 'Science & Tech',
    exams: ['UPSC', 'WBCS', 'RRB'],
    date: daysAgo(5),
    summary:
      'NISAR was launched on 30 July 2025 aboard GSLV-F16 from Sriharikota. It carries an L-band radar from NASA and an S-band radar from ISRO to map changes in land, ice and forests.',
    keyFacts: [
      'NISAR stands for NASA-ISRO Synthetic Aperture Radar.',
      'It was placed in a sun-synchronous orbit.',
      'Radar imaging works through clouds and at night.',
    ],
    source: 'ISRO',
  },
  {
    id: 'ca-ax4',
    title: 'Shubhanshu Shukla becomes the first Indian aboard the ISS',
    category: 'Science & Tech',
    exams: ['SSC', 'RRB', 'Banking', 'WBCS'],
    date: daysAgo(6),
    summary:
      'Group Captain Shubhanshu Shukla flew on Axiom Mission 4 in June 2025, becoming the first Indian to visit the International Space Station and the second Indian in space after Rakesh Sharma (1984).',
    keyFacts: [
      'Launched on a SpaceX Falcon 9 from the Kennedy Space Center.',
      'The experience feeds into ISRO’s Gaganyaan human spaceflight programme.',
      'Rakesh Sharma flew aboard Soyuz T-11 in 1984.',
    ],
    source: 'ISRO / Axiom Space',
  },
  {
    id: 'ca-sundarban',
    title: 'Revision note: Sundarban Wetland remains India’s largest Ramsar site',
    category: 'West Bengal',
    exams: ['WBCS', 'WBPSC'],
    date: daysAgo(7),
    summary:
      'The Indian Sundarban was designated a Ramsar wetland of international importance in 2019. With the growing list of Indian Ramsar sites, WBPSC papers often ask which is the largest.',
    keyFacts: [
      'Sundarbans National Park is a UNESCO World Heritage Site (1987).',
      'It is home to the Royal Bengal tiger in mangrove habitat.',
      'East Kolkata Wetlands (2002) is also a Ramsar site in West Bengal.',
    ],
    source: 'Ramsar Convention Secretariat',
  },
  {
    id: 'ca-santiniketan',
    title: 'Revision note: Santiniketan on the UNESCO World Heritage List',
    category: 'West Bengal',
    exams: ['WBCS', 'WBPSC', 'SSC'],
    date: daysAgo(8),
    summary:
      'Santiniketan in Birbhum, founded around Rabindranath Tagore’s ashram, was inscribed as a UNESCO World Heritage Site in September 2023 — India’s 41st.',
    keyFacts: [
      'Visva-Bharati was founded by Tagore in 1921.',
      'Tagore received the Nobel Prize in Literature in 1913.',
      'Darjeeling Himalayan Railway (1999) is another World Heritage property in West Bengal.',
    ],
    source: 'UNESCO',
  },
  {
    id: 'ca-fc',
    title: 'Sixteenth Finance Commission covers the award period 2026–31',
    category: 'Economy',
    exams: ['UPSC', 'WBCS', 'Banking'],
    date: daysAgo(9),
    summary:
      'Chaired by Dr. Arvind Panagariya, the Sixteenth Finance Commission recommends how central taxes are shared between the Union and the States for 2026–27 to 2030–31.',
    keyFacts: [
      'A Finance Commission is constituted every five years under Article 280.',
      'The First Finance Commission was chaired by K. C. Neogy (1951).',
      'It recommends vertical and horizontal devolution of taxes.',
    ],
    source: 'Ministry of Finance',
  },
]

/* ------------------------------------------------------------------ */
/* Government job openings (sample notifications)                      */
/* ------------------------------------------------------------------ */

export const jobOpenings: JobOpening[] = [
  {
    id: 'job-wbcs',
    title: 'WBCS (Exe.) etc. Examination',
    body: 'WBPSC/WBCS',
    organisation: 'West Bengal Public Service Commission',
    vacancies: 562,
    qualification: 'Graduate in any discipline; reading, writing and speaking Bengali (or Nepali for hill areas)',
    ageLimit: '21–36 years (Group A & B), relaxations as per rules',
    fee: '₹210 (General); SC/ST of West Bengal and PwD exempt',
    lastDate: daysFromNow(19),
    summary:
      'Recruitment to WBCS (Executive), WB Revenue Service, WB Co-operative Service and allied Group A–D posts through Preliminary, Main and Personality Test.',
    keyDates: [
      { label: 'Online application opens', value: 'Open now' },
      { label: 'Preliminary exam', value: 'Tentatively in the next quarter' },
    ],
    officialSite: 'https://wbpsc.gov.in',
  },
  {
    id: 'job-cgl',
    title: 'Combined Graduate Level Examination (CGL)',
    body: 'SSC',
    organisation: 'Staff Selection Commission',
    vacancies: 14582,
    qualification: 'Bachelor’s degree from a recognised university',
    ageLimit: '18–32 years, post-wise',
    fee: '₹100; women, SC, ST, PwBD and ex-servicemen exempt',
    lastDate: daysFromNow(11),
    summary:
      'Group B and C posts in central ministries and departments, including ASO, Inspector (Income Tax, Central Excise) and Auditor.',
    keyDates: [
      { label: 'Tier 1 (CBT)', value: 'Six to eight weeks after closing' },
      { label: 'Tier 2', value: 'Announced with Tier 1 result' },
    ],
    officialSite: 'https://ssc.gov.in',
  },
  {
    id: 'job-ntpc',
    title: 'NTPC Graduate Level (CEN)',
    body: 'RRB',
    organisation: 'Railway Recruitment Boards',
    vacancies: 5810,
    qualification: 'Graduate; typing proficiency for clerical posts',
    ageLimit: '18–33 years',
    fee: '₹500 (₹400 refunded on appearing in CBT-1); ₹250 for reserved categories',
    lastDate: daysFromNow(26),
    summary:
      'Station Master, Goods Train Manager, Chief Commercial cum Ticket Supervisor, Junior Account Assistant cum Typist and allied posts.',
    keyDates: [
      { label: 'CBT-1', value: 'Schedule to be published by RRBs' },
      { label: 'Choose RRB zone', value: 'Kolkata / Malda for West Bengal' },
    ],
    officialSite: 'https://www.rrbkolkata.gov.in',
  },
  {
    id: 'job-po',
    title: 'Probationary Officers / Management Trainees (CRP PO/MT)',
    body: 'Banking',
    organisation: 'Institute of Banking Personnel Selection',
    vacancies: 5208,
    qualification: 'Graduate in any discipline',
    ageLimit: '20–30 years',
    fee: '₹850 (General/OBC); ₹175 for SC/ST/PwBD',
    lastDate: daysFromNow(6),
    summary: 'Officer-level recruitment across participating public sector banks, through Prelims, Mains and Interview.',
    keyDates: [
      { label: 'Prelims', value: 'Within six weeks of closing' },
      { label: 'Mains', value: 'About one month after Prelims' },
    ],
    officialSite: 'https://www.ibps.in',
  },
  {
    id: 'job-cse',
    title: 'Civil Services Examination',
    body: 'UPSC',
    organisation: 'Union Public Service Commission',
    vacancies: 979,
    qualification: 'Graduate in any discipline',
    ageLimit: '21–32 years (General), relaxations as per rules',
    fee: '₹100; women, SC, ST and PwBD exempt',
    lastDate: daysFromNow(44),
    summary: 'IAS, IPS, IFS, IRS and other All India and Central Services through Prelims, Mains and Personality Test.',
    keyDates: [
      { label: 'Prelims', value: 'Late May, as per UPSC calendar' },
      { label: 'Mains', value: 'September' },
    ],
    officialSite: 'https://upsc.gov.in',
  },
  {
    id: 'job-clerk',
    title: 'Clerkship Examination',
    body: 'WBPSC/WBCS',
    organisation: 'West Bengal Public Service Commission',
    vacancies: 3205,
    qualification: 'Madhyamik (Class 10) pass; computer typing in English',
    ageLimit: '18–40 years',
    fee: '₹110; SC/ST of West Bengal and PwD exempt',
    lastDate: daysFromNow(3),
    summary: 'Lower Division Assistant and Clerk posts in West Bengal Government offices across districts.',
    keyDates: [
      { label: 'Part I (objective)', value: 'Date to be notified' },
      { label: 'Part II & typing test', value: 'For qualified candidates' },
    ],
    officialSite: 'https://wbpsc.gov.in',
  },
]

/* ------------------------------------------------------------------ */
/* Prototype quiz bank — exactly 8 questions                           */
/* ------------------------------------------------------------------ */

export const quizDefaults = {
  title: 'Saturday GS & Current Affairs Sprint',
  category: 'General Studies + Current Affairs',
  perQuestionSeconds: 30,
  timerChoices: [10, 15, 20, 30, 45],
  categories: ['General Studies + Current Affairs', 'WBCS Prelims Pattern', 'SSC / RRB General Awareness', 'Banking Awareness', 'UPSC Prelims Pattern'],
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Indian Polity',
    question: 'Which Article of the Constitution of India abolishes untouchability and forbids its practice in any form?',
    options: ['Article 14', 'Article 15', 'Article 17', 'Article 21'],
    answer: 2,
    explanation: 'Article 17 abolishes untouchability. Its enforcement is carried out through the Protection of Civil Rights Act, 1955.',
    active: true,
  },
  {
    id: 'q2',
    topic: 'Modern History',
    question: 'The Partition of Bengal (1905) was annulled in which year?',
    options: ['1909', '1911', '1916', '1919'],
    answer: 1,
    explanation: 'The partition was annulled at the Delhi Durbar of 1911, where the shift of the capital from Calcutta to Delhi was also announced.',
    active: true,
  },
  {
    id: 'q3',
    topic: 'Geography',
    question: 'Which is the longest river of peninsular India, often called the “Dakshin Ganga”?',
    options: ['Krishna', 'Godavari', 'Narmada', 'Mahanadi'],
    answer: 1,
    explanation: 'The Godavari rises at Trimbakeshwar near Nashik and flows about 1,465 km to the Bay of Bengal.',
    active: true,
  },
  {
    id: 'q4',
    topic: 'Economy',
    question: 'Which body decides the policy repo rate in India?',
    options: ['NITI Aayog', 'Finance Commission', 'Monetary Policy Committee of the RBI', 'Securities and Exchange Board of India'],
    answer: 2,
    explanation: 'The six-member Monetary Policy Committee, set up under the amended RBI Act, 1934, fixes the policy repo rate.',
    active: true,
  },
  {
    id: 'q5',
    topic: 'General Science',
    question: 'Which vitamin is synthesised in human skin on exposure to sunlight?',
    options: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'],
    answer: 3,
    explanation: 'Ultraviolet-B rays convert 7-dehydrocholesterol in the skin into vitamin D3 (cholecalciferol).',
    active: true,
  },
  {
    id: 'q6',
    topic: 'West Bengal GK',
    question: 'Dr. Bidhan Chandra Roy, whose birthday (1 July) is observed as National Doctors’ Day, served as which Chief Minister of West Bengal?',
    options: ['First', 'Second', 'Third', 'Fourth'],
    answer: 1,
    explanation: 'Dr. B. C. Roy was the second Chief Minister (1948–1962), after Prafulla Chandra Ghosh. He received the Bharat Ratna in 1961.',
    active: true,
  },
  {
    id: 'q7',
    topic: 'Current Affairs',
    question: 'On which mission did Shubhanshu Shukla become the first Indian to visit the International Space Station in 2025?',
    options: ['Gaganyaan G1', 'Axiom Mission 4', 'SpaceX Crew-10', 'Soyuz MS-27'],
    answer: 1,
    explanation: 'Axiom Mission 4 (Ax-4) launched in June 2025. Shukla is the second Indian in space after Rakesh Sharma (1984).',
    active: true,
  },
  {
    id: 'q8',
    topic: 'Science & Tech (Current)',
    question: 'NISAR, the Earth-observation satellite launched on GSLV-F16 in July 2025, is a joint mission of ISRO and which agency?',
    options: ['ESA', 'JAXA', 'NASA', 'Roscosmos'],
    answer: 2,
    explanation: 'NISAR is the NASA-ISRO Synthetic Aperture Radar mission, carrying NASA’s L-band and ISRO’s S-band radars.',
    active: true,
  },
]

/** Eight demo participants so the Top 5 / Top 10 report looks full from the start. */
export const seedAttempts: SeedAttempt[] = [
  { studentId: 'seed-01', name: 'Ananya Chakraborty', exam: 'WBCS', score: 7, total: 8, attempted: 8, timeTakenSec: 142 },
  { studentId: 'seed-02', name: 'Sourav Mondal', exam: 'SSC CGL', score: 7, total: 8, attempted: 8, timeTakenSec: 168 },
  { studentId: 'seed-03', name: 'Debolina Pal', exam: 'IBPS PO', score: 6, total: 8, attempted: 7, timeTakenSec: 151 },
  { studentId: 'seed-04', name: 'Imran Hossain', exam: 'RRB NTPC', score: 6, total: 8, attempted: 8, timeTakenSec: 189 },
  { studentId: 'seed-05', name: 'Tanushree Saha', exam: 'WBCS', score: 6, total: 8, attempted: 8, timeTakenSec: 203 },
  { studentId: 'seed-06', name: 'Kunal Gorai', exam: 'SSC CHSL', score: 5, total: 8, attempted: 7, timeTakenSec: 176 },
  { studentId: 'seed-07', name: 'Rakesh Bauri', exam: 'RRB NTPC', score: 5, total: 8, attempted: 8, timeTakenSec: 214 },
  { studentId: 'seed-08', name: 'Ritika Singh', exam: 'UPSC CSE', score: 4, total: 8, attempted: 6, timeTakenSec: 198 },
]

export const pastQuizzes = [
  { id: 'pq-48', title: 'Modern Indian History Sprint', date: daysAgo(7), participants: 31, topper: 'Ananya Chakraborty', topScore: '8/8' },
  { id: 'pq-47', title: 'Indian Economy & Budget Basics', date: daysAgo(14), participants: 27, topper: 'Sourav Mondal', topScore: '7/8' },
  { id: 'pq-46', title: 'West Bengal GK Special', date: daysAgo(21), participants: 34, topper: 'Debolina Pal', topScore: '8/8' },
]

/* ------------------------------------------------------------------ */
/* Demo students & admin                                               */
/* ------------------------------------------------------------------ */

export const demoStudents: DemoStudent[] = [
  {
    id: 'BCM-24-0117',
    password: 'aritra@bcmcl',
    name: 'Aritra Banerjee',
    exam: 'WBCS',
    syllabusKey: 'WBCS',
    seat: 'A07',
    shift: 'morning',
    shiftLabel: 'Morning · 6 AM – 12 PM',
    plan: 'single',
    memberSince: '2024-03-04',
    feeValidTill: daysFromNow(23),
    phone: '+91 90000 11117',
    studyHistory: [190, 225, 0, 240, 260, 210, 245, 230, 275, 250, 0, 265, 280, 240],
  },
  {
    id: 'BCM-25-0342',
    password: 'priya@bcmcl',
    name: 'Priya Mahato',
    exam: 'SSC CGL',
    syllabusKey: 'SSC CGL',
    seat: 'R03',
    shift: 'evening',
    shiftLabel: 'Evening · 6 PM – 10 PM',
    plan: 'single',
    memberSince: '2025-01-13',
    feeValidTill: daysFromNow(9),
    phone: '+91 90000 13342',
    studyHistory: [150, 0, 170, 180, 165, 0, 190, 200, 175, 185, 195, 0, 180, 205],
  },
  {
    id: 'BCM-23-0089',
    password: 'rohit@bcmcl',
    name: 'Rohit Verma',
    exam: 'RRB NTPC',
    syllabusKey: 'RRB NTPC',
    seat: 'C04',
    shift: 'cabin',
    shiftLabel: '24×7 Dedicated Cabin',
    plan: 'cabin',
    memberSince: '2023-08-21',
    feeValidTill: daysFromNow(17),
    phone: '+91 90000 10089',
    studyHistory: [300, 320, 285, 0, 340, 310, 295, 330, 0, 315, 345, 300, 325, 335],
  },
]

export const adminAccount = {
  username: 'quizmaster',
  password: 'bcmcl@2026',
  name: 'Prof. Anirban Sen',
  role: 'Quiz Master · Academic Mentor',
}

/* ------------------------------------------------------------------ */
/* Admission enquiries (pre-loaded)                                    */
/* ------------------------------------------------------------------ */

export const seedEnquiries = [
  {
    ref: 'BCMCL-2026-4127',
    name: 'Subhajit Karmakar',
    mobile: '+91 90000 24127',
    email: 'subhajit.k@example.com',
    exam: 'WBCS' as TargetExam,
    shiftOption: 'night',
    seat: 'A18',
    addOns: ['locker'] as AddOn['id'][],
    plan: 'night' as PlanId,
    monthly: 900,
    submittedAt: Date.now() - 3 * DAY,
    status: 'Seat Confirmed' as const,
  },
  {
    ref: 'BCMCL-2026-4133',
    name: 'Rimpa Bauri',
    mobile: '+91 90000 24133',
    email: 'rimpa.bauri@example.com',
    exam: 'SSC' as TargetExam,
    shiftOption: 'morning-afternoon',
    seat: 'R05',
    addOns: ['digest'] as AddOn['id'][],
    plan: 'double' as PlanId,
    monthly: 1200,
    submittedAt: Date.now() - 1 * DAY,
    status: 'Contacted' as const,
  },
  {
    ref: 'BCMCL-2026-4139',
    name: 'Aniket Prasad',
    mobile: '+91 90000 24139',
    email: 'aniket.prasad@example.com',
    exam: 'RRB' as TargetExam,
    shiftOption: 'cabin',
    seat: 'C09',
    addOns: [] as AddOn['id'][],
    plan: 'cabin' as PlanId,
    monthly: 1650,
    submittedAt: Date.now() - 5 * 60 * 60 * 1000,
    status: 'Pending Review' as const,
  },
]

/* ------------------------------------------------------------------ */
/* Facilities                                                          */
/* ------------------------------------------------------------------ */

export const newspapers = ['The Hindu', 'Anandabazar Patrika', 'The Telegraph', 'Bartaman', 'Pratiyogita Darpan', 'Employment News', 'Yojana', 'Kurukshetra']

/* ------------------------------------------------------------------ */
/* Exam focus tracks                                                   */
/* ------------------------------------------------------------------ */

export const examTracks = [
  { code: 'WBCS', name: 'West Bengal Civil Service', body: 'WBPSC', note: 'Prelims, Main & Personality Test. Bengali-medium notes at the desk.' },
  { code: 'WBPSC', name: 'Clerkship & Misc. Services', body: 'WBPSC', note: 'Arithmetic drills and typing practice terminals.' },
  { code: 'RRB', name: 'Railways — NTPC & Group D', body: 'RRBs', note: 'CBT-pattern mocks and PYQ binders by year.' },
  { code: 'SSC', name: 'CGL · CHSL · MTS', body: 'SSC', note: 'Tier-wise quant and English practice sets.' },
  { code: 'BANK', name: 'IBPS · SBI PO & Clerk', body: 'IBPS / SBI', note: 'Banking awareness digest and speed-maths hour.' },
  { code: 'UPSC', name: 'Civil Services', body: 'UPSC', note: 'Answer-writing circle every Sunday with mentor review.' },
]

/* ------------------------------------------------------------------ */
/* Syllabus checklists                                                 */
/* ------------------------------------------------------------------ */

export const syllabus: Record<SyllabusKey, SyllabusGroup[]> = {
  WBCS: [
    {
      title: 'Preliminary — General Studies',
      topics: [
        'English composition',
        'General science',
        'Current events of national & international importance',
        'History of India',
        'Geography of India with special reference to West Bengal',
        'Indian polity and economy',
        'Indian national movement',
        'General mental ability',
      ],
    },
    {
      title: 'Main — Compulsory papers',
      topics: [
        'Paper I: Bengali / Hindi / Urdu / Nepali / Santali',
        'Paper II: English',
        'Paper III: GS I — History & Geography',
        'Paper IV: GS II — Science, Environment, Sports',
        'Paper V: Indian Constitution & Economy',
        'Paper VI: Arithmetic & Test of Reasoning',
      ],
    },
  ],
  WBPSC: [
    {
      title: 'Clerkship — Part I',
      topics: ['English (objective)', 'General Studies', 'Arithmetic'],
    },
    {
      title: 'Clerkship — Part II',
      topics: ['English (descriptive)', 'Bengali / Nepali (descriptive)', 'Computer typing test'],
    },
  ],
  'SSC CGL': [
    {
      title: 'Quantitative Aptitude',
      topics: ['Number system', 'Percentage & ratio', 'Profit, loss & discount', 'Time & work', 'Geometry', 'Trigonometry', 'Mensuration', 'Data interpretation'],
    },
    {
      title: 'Reasoning',
      topics: ['Analogy & classification', 'Coding-decoding', 'Series', 'Syllogism', 'Blood relations', 'Non-verbal reasoning'],
    },
    {
      title: 'English & General Awareness',
      topics: ['Reading comprehension', 'Error spotting', 'Cloze test', 'Idioms & phrases', 'Static GK', 'Polity & history', 'Science'],
    },
  ],
  'RRB NTPC': [
    {
      title: 'Mathematics',
      topics: ['Number system & BODMAS', 'Decimals & fractions', 'LCM & HCF', 'Ratio & proportion', 'Mensuration', 'Time & distance', 'Simple & compound interest', 'Elementary statistics'],
    },
    {
      title: 'General Intelligence & Reasoning',
      topics: ['Analogies', 'Number & alphabet series', 'Coding-decoding', 'Puzzles', 'Venn diagrams', 'Statement & conclusion'],
    },
    {
      title: 'General Awareness',
      topics: ['Current events', 'Indian history & freedom struggle', 'Indian geography', 'Indian polity', 'General science up to Class 10', 'Railways & national organisations'],
    },
  ],
  'IBPS PO': [
    {
      title: 'Prelims',
      topics: ['English language', 'Quantitative aptitude', 'Reasoning ability'],
    },
    {
      title: 'Mains',
      topics: ['Reasoning & computer aptitude', 'Data analysis & interpretation', 'General, economy & banking awareness', 'English language', 'Descriptive: essay & letter'],
    },
  ],
  'UPSC CSE': [
    {
      title: 'Prelims',
      topics: ['GS Paper I — current events', 'History of India & national movement', 'Indian & world geography', 'Polity & governance', 'Economic & social development', 'Environment & ecology', 'General science', 'CSAT — comprehension & reasoning'],
    },
    {
      title: 'Mains',
      topics: ['Essay', 'GS I — heritage, history, society, geography', 'GS II — governance, constitution, IR', 'GS III — economy, technology, security', 'GS IV — ethics & aptitude', 'Optional paper I & II'],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* PYQ vault (practice sets in the pattern of each paper)              */
/* ------------------------------------------------------------------ */

export const pyqVault: Record<SyllabusKey, PyqPaper[]> = {
  WBCS: [
    {
      id: 'wbcs-pre',
      title: 'WBCS Preliminary — General Studies',
      stage: 'Preliminary',
      year: 2023,
      questions: [
        { q: 'Who founded the Atmiya Sabha in 1815?', options: ['Debendranath Tagore', 'Raja Ram Mohan Roy', 'Keshab Chandra Sen', 'Ishwar Chandra Vidyasagar'], answer: 1, note: 'Ram Mohan Roy founded the Atmiya Sabha (1815) and later the Brahmo Sabha (1828).' },
        { q: 'In which year was the Damodar Valley Corporation set up?', options: ['1945', '1948', '1951', '1956'], answer: 1, note: 'DVC was established on 7 July 1948, modelled on the Tennessee Valley Authority.' },
        { q: 'Jaldapara National Park is in which district of West Bengal?', options: ['Darjeeling', 'Jalpaiguri', 'Alipurduar', 'Cooch Behar'], answer: 2, note: 'Jaldapara lies in Alipurduar district, carved out of Jalpaiguri in 2014.' },
        { q: 'Who wrote the novel “Anandamath”?', options: ['Rabindranath Tagore', 'Sarat Chandra Chattopadhyay', 'Bankim Chandra Chattopadhyay', 'Michael Madhusudan Dutt'], answer: 2, note: 'Bankim Chandra’s Anandamath (1882) contains the song “Vande Mataram”.' },
      ],
    },
    {
      id: 'wbcs-polity',
      title: 'WBCS Main — Constitution & Economy',
      stage: 'Main',
      year: 2022,
      questions: [
        { q: 'Article 356 of the Constitution deals with:', options: ['Financial emergency', 'President’s Rule in a State', 'National emergency', 'Amendment procedure'], answer: 1, note: 'Article 356 covers failure of constitutional machinery in a State.' },
        { q: 'The Permanent Settlement in Bengal was introduced by:', options: ['Lord Cornwallis', 'Lord Wellesley', 'Warren Hastings', 'Lord Dalhousie'], answer: 0, note: 'Introduced by Lord Cornwallis in 1793.' },
        { q: 'The Hooghly river is a distributary of the:', options: ['Brahmaputra', 'Ganga', 'Damodar', 'Teesta'], answer: 1, note: 'The Hooghly branches off the Ganga near Farakka.' },
      ],
    },
  ],
  WBPSC: [
    {
      id: 'wbpsc-clerk',
      title: 'WBPSC Clerkship — Part I',
      stage: 'Part I',
      year: 2022,
      questions: [
        { q: 'Rabindranath Tagore received the Nobel Prize in Literature in:', options: ['1910', '1913', '1915', '1921'], answer: 1, note: 'He was the first non-European Nobel laureate in Literature (1913), for Gitanjali.' },
        { q: 'Who was the first President of the Indian National Congress?', options: ['Dadabhai Naoroji', 'Surendranath Banerjee', 'W. C. Bonnerjee', 'A. O. Hume'], answer: 2, note: 'W. C. Bonnerjee presided over the first session in Bombay, 1885.' },
        { q: 'Simple interest on ₹5,000 at 8% per annum for 3 years is:', options: ['₹1,000', '₹1,200', '₹1,400', '₹1,600'], answer: 1, note: 'SI = P × R × T / 100 = 5000 × 8 × 3 / 100 = ₹1,200.' },
      ],
    },
  ],
  'SSC CGL': [
    {
      id: 'cgl-t1',
      title: 'SSC CGL Tier 1 — Mixed',
      stage: 'Tier 1',
      year: 2024,
      questions: [
        { q: 'A train 120 m long crosses a pole in 6 seconds. Its speed is:', options: ['60 km/h', '66 km/h', '72 km/h', '80 km/h'], answer: 2, note: '120 ÷ 6 = 20 m/s; 20 × 18/5 = 72 km/h.' },
        { q: 'Fundamental Duties were added to the Constitution by which Amendment?', options: ['24th', '42nd', '44th', '52nd'], answer: 1, note: 'The 42nd Amendment (1976) added Part IV-A, Article 51A, on the Swaran Singh Committee’s advice.' },
        { q: 'Choose the synonym of “Candid”.', options: ['Frank', 'Secretive', 'Hesitant', 'Polite'], answer: 0, note: 'Candid means frank and honest.' },
      ],
    },
  ],
  'RRB NTPC': [
    {
      id: 'ntpc-cbt1',
      title: 'RRB NTPC CBT-1 — Mixed',
      stage: 'CBT-1',
      year: 2021,
      questions: [
        { q: 'Which gas is used in the hydrogenation of vegetable oils to make vanaspati?', options: ['Oxygen', 'Nitrogen', 'Hydrogen', 'Carbon dioxide'], answer: 2, note: 'Hydrogen is added in the presence of a nickel catalyst.' },
        { q: 'Find the next number: 2, 6, 12, 20, 30, ?', options: ['40', '42', '44', '48'], answer: 1, note: 'The pattern is n(n+1): 6 × 7 = 42.' },
        { q: 'The Konark Sun Temple is in which State?', options: ['Odisha', 'Andhra Pradesh', 'West Bengal', 'Madhya Pradesh'], answer: 0, note: 'Built by King Narasimhadeva I of the Eastern Ganga dynasty; a World Heritage Site.' },
      ],
    },
  ],
  'IBPS PO': [
    {
      id: 'po-pre',
      title: 'IBPS PO Prelims — Mixed',
      stage: 'Prelims',
      year: 2024,
      questions: [
        { q: 'What does NEFT stand for?', options: ['National Electronic Funds Transfer', 'Net Electronic Fund Transaction', 'National E-Finance Transfer', 'New Electronic Funds Transfer'], answer: 0, note: 'NEFT is a payment system operated by the RBI.' },
        { q: 'A sum doubles itself in 8 years at simple interest. The rate of interest is:', options: ['8%', '10%', '12.5%', '15%'], answer: 2, note: 'Interest equals principal in 8 years: R = 100 ÷ 8 = 12.5%.' },
        { q: 'Which body regulates the insurance sector in India?', options: ['SEBI', 'IRDAI', 'PFRDA', 'NABARD'], answer: 1, note: 'The Insurance Regulatory and Development Authority of India.' },
      ],
    },
  ],
  'UPSC CSE': [
    {
      id: 'cse-pre',
      title: 'UPSC Prelims — GS Paper I',
      stage: 'Prelims',
      year: 2023,
      questions: [
        { q: 'The Tropic of Cancer does NOT pass through which of these States?', options: ['Jharkhand', 'Tripura', 'Odisha', 'West Bengal'], answer: 2, note: 'It passes through Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura and Mizoram.' },
        { q: 'Anti-defection provisions are contained in which Schedule?', options: ['Eighth', 'Ninth', 'Tenth', 'Eleventh'], answer: 2, note: 'Added by the 52nd Amendment Act, 1985.' },
        { q: 'Which of these is a kharif crop?', options: ['Wheat', 'Mustard', 'Gram', 'Paddy'], answer: 3, note: 'Kharif crops are sown with the monsoon and harvested in autumn.' },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Imagery                                                             */
/* ------------------------------------------------------------------ */

export const imagery = {
  hero: {
    src: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1400&q=72',
    alt: 'Rows of study desks under warm lamps in a quiet library hall',
    caption: 'The Quiet Study Hall before the morning shift',
  },
  facilityHall: {
    src: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=70',
    alt: 'A long reading room lined with bookshelves',
  },
  facilityNotes: {
    src: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=70',
    alt: 'An aspirant writing notes beside an open book',
  },
  facilityNight: {
    src: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=70',
    alt: 'Notebook, pencil and books on a desk',
  },
  quiz: {
    src: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=70',
    alt: 'Library shelves lit by afternoon light',
  },
}
