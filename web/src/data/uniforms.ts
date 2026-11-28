export type UniformCategory = 'School Girl' | 'School Boy' | 'Sports Tracksuit' | 'Doctor & Nurse';

export type UniformPiece = {
  id: string;
  label: string;
  shortLabel: string;
  fabric: string;
  detail: string;
  options: string;
};

export const categories: UniformCategory[] = ['School Girl', 'School Boy', 'Sports Tracksuit', 'Doctor & Nurse'];

export const pieceLabels: Record<UniformCategory, UniformPiece[]> = {
  'School Girl': [
    { id: 'outer', label: 'Blazer', shortLabel: '01 · Outerwear', fabric: '65% combed cotton / 35% anti-pill poly', detail: 'Double-felled seams', options: 'Navy · Forest · Crest' },
    { id: 'inner', label: 'White blouse', shortLabel: '02 · Innerwear', fabric: '100% breathable cotton twill', detail: 'Reinforced cuffs', options: 'Monogram · Piping' },
    { id: 'accessory', label: 'House bow', shortLabel: '03 · Accessories', fabric: 'Silk-touch woven polyester', detail: 'Hand-finished loops', options: 'House colours' },
    { id: 'bottom', label: 'Pleated skirt', shortLabel: '04 · Bottoms', fabric: 'Wrinkle-resistant suiting blend', detail: 'Hidden expansion waist', options: 'Waist 22–34 in' },
    { id: 'shoe', label: 'Leather shoes', shortLabel: '05 · Footwear', fabric: 'Polished synthetic leather', detail: 'Flexible anti-slip sole', options: 'Black · Oxford' }
  ],
  'School Boy': [
    { id: 'outer', label: 'Blazer', shortLabel: '01 · Outerwear', fabric: '65% wool-look poly / 35% viscose', detail: 'Structured shoulder', options: 'Navy · Maroon · Crest' },
    { id: 'inner', label: 'Shirt', shortLabel: '02 · Innerwear', fabric: '100% combed cotton', detail: 'Colour-fast finish', options: 'Pocket · Initials' },
    { id: 'accessory', label: 'Striped tie', shortLabel: '03 · Accessories', fabric: 'Jacquard polyester', detail: 'Stain-release finish', options: 'House stripes' },
    { id: 'bottom', label: 'Trousers', shortLabel: '04 · Bottoms', fabric: 'Poly-viscose suiting', detail: 'Hard-wearing knees', options: 'Waist 24–40 in' },
    { id: 'shoe', label: 'Leather shoes', shortLabel: '05 · Footwear', fabric: 'Polished PU leather', detail: 'Cushioned insole', options: 'Black · Brown' }
  ],
  'Sports Tracksuit': [
    { id: 'outer', label: 'Track jacket', shortLabel: '01 · Outerwear', fabric: 'Recycled performance polyester', detail: 'Bonded zip seams', options: 'Team · House colour' },
    { id: 'inner', label: 'Athletic tee', shortLabel: '02 · Innerwear', fabric: '145gsm moisture-wicking knit', detail: 'Flatlock stitching', options: 'Sublimation print' },
    { id: 'accessory', label: 'Team belt', shortLabel: '03 · Accessories', fabric: 'Elasticated woven webbing', detail: 'Low-friction closure', options: 'Embroidered badge' },
    { id: 'bottom', label: 'Track pants', shortLabel: '04 · Bottoms', fabric: 'Water-resistant stretch knit', detail: 'Zipped ankle opening', options: 'Piping · Reflective' },
    { id: 'shoe', label: 'Sports shoes', shortLabel: '05 · Footwear', fabric: 'Mesh / rubber outsole', detail: 'Flexible grip tread', options: 'White · Teal · Navy' }
  ],
  'Doctor & Nurse': [
    { id: 'outer', label: 'Lab coat', shortLabel: '01 · Outerwear', fabric: '65% cotton / 35% polyester', detail: 'Barrier-finished weave', options: 'Long · Short · Crest' },
    { id: 'inner', label: 'Scrub top', shortLabel: '02 · Innerwear', fabric: 'Four-way stretch poly-cotton', detail: 'Antimicrobial finish', options: 'Teal · Navy · Maroon' },
    { id: 'accessory', label: 'ID badge', shortLabel: '03 · Accessories', fabric: 'Recycled ABS / woven cord', detail: 'Breakaway safety clip', options: 'Name · Department' },
    { id: 'bottom', label: 'Scrub trousers', shortLabel: '04 · Bottoms', fabric: 'Soft-touch stretch twill', detail: 'Double-stitched pockets', options: 'Waist 26–44 in' },
    { id: 'shoe', label: 'Medical shoes', shortLabel: '05 · Footwear', fabric: 'Fluid-resistant upper', detail: 'Slip-resistant outsole', options: 'Black · White' }
  ]
};
