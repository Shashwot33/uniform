export const homeContent = {
  // SAMPLE VALUES: replace with real figures before launch
  stats: [{ value: 24, label: 'Schools served' }, { value: 1800, label: 'Pieces made' }, { value: 21, label: 'Turnaround days' }, { value: 8, label: 'Years in tailoring' }],
  // CONFIRM WITH CLIENT
  craft: [
    { title: 'Fabric', detail: 'Review fabric swatches and approve the colour before production.', image: 'craft-fabric' },
    { title: 'Stitching', detail: 'Check the fit, colours and badge on a full sample set.', image: 'craft-stitch' },
    { title: 'Finishing', detail: 'Each piece is checked and labelled before packing.', image: 'craft-press' },
  ],
  hero: {
    lines: ['Uniforms for schools,', 'colleges and hospitals.'],
    introduction:
      'Design coordinated uniform sets for schools, colleges and healthcare teams across Kathmandu Valley.',
    quoteLabel: 'Get a quote',
    estimatorLabel: 'Open the estimator',
  },
  partners: {
    label: 'Sample school crests for Kathmandu Valley',
    count: 4,
    countLabel: 'fictional examples',
  },
  categories: {
    heading: 'Pick where it will be worn',
  },
  process: {
    eyebrow: '04 / Our process',
    heading: 'From enquiry to delivery in six steps',
    link: 'See the full process',
  },
  estimator: {
    eyebrow: '05 / Plan your order',
    heading: 'A clearer idea of your uniform budget.',
    introduction:
      'Choose the pieces and order details to see an estimate. We confirm the final price after the sample.',
  },
  closing: {
    heading: 'Tell us the date you need the uniforms. We will work back from it.',
    enquiry: 'Send an enquiry',
    whatsapp: 'Chat on WhatsApp',
  },
} as const;
