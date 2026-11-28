export type ProcessStep = {
  id: string;
  title: string;
  short: string;
  detail: string;
  duration: string;
  image: string;
};

export const processSteps: ProcessStep[] = [
  {
    id: '1',
    title: 'Enquiry',
    short: 'Tell us the items, colours, badge and how many students.',
    detail:
      'Call, message us on WhatsApp or fill the form. We ask for your colours, the badge file, the items you want, the number of students and the date you need the order.',
    duration: 'Day 1',
    image: '/img/process/step-1.webp',
  },
  {
    id: '2',
    title: 'Measurement',
    short: 'We measure a sample group so the sizes match real students.',
    detail:
      'We send a size chart and measure a few students from each class. From that we work out how many pieces of each size to make.',
    duration: '[2 to 3] days',
    image: '/img/process/step-2.webp',
  },
  {
    id: '3',
    title: 'Fabric and colour',
    short: 'You see the cloth and approve the colour.',
    detail:
      'We show swatches in your colours. You choose the fabric, and we match the badge colours in the piping, ties and embroidery thread.',
    duration: '[2] days',
    image: '/img/process/step-3.webp',
  },
  {
    id: '4',
    title: 'Sample set',
    short: 'We stitch one full set for you to check.',
    detail:
      'One complete set is stitched and fitted. You check the fit, the colour and the badge. We change anything that is not right before the full order starts.',
    duration: '[5 to 7] days',
    image: '/img/process/step-4.webp',
  },
  {
    id: '5',
    title: 'Production',
    short: 'Cutting, stitching, logo work and a check on every piece.',
    detail:
      'The full order is cut and stitched. Badges are embroidered. Every piece is checked and labelled with the class and size.',
    duration: '[2 to 3] weeks',
    image: '/img/process/step-5.webp',
  },
  {
    id: '6',
    title: 'Delivery',
    short: 'Packed by class and delivered before term starts.',
    detail:
      'Uniforms are packed class by class and delivered to your school. If a size is wrong we exchange it within [7] days.',
    duration: '[1 to 2] days',
    image: '/img/process/step-6.webp',
  },
];
