export const schoolLogos = [
  { name: 'Summit Academy', mark: 'SA', color: '#334e71' },
  { name: 'Himalaya Grove School', mark: 'HG', color: '#33594d' },
  { name: 'Cedar Valley School', mark: 'CV', color: '#74434c' },
  { name: 'Valley Crest Academy', mark: 'VC', color: '#5b497b' },
].map((school, index) => ({ ...school, file: `/logos/school-${index + 1}.svg` }));
