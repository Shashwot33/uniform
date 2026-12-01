export const site = {
  brand: 'Uniform World',
  city: 'Kathmandu Valley, Nepal',
  phone: 'Available through the enquiry form',
  whatsapp: '',
  email: 'Use the enquiry form',
  address: 'Kathmandu Valley, Nepal',
  hours: 'Sunday–Friday, 10 am–5 pm (sample hours)',
  facebook: '',
  instagram: '',
  mapEmbedUrl: '',
  year: '2026',
  whatsappMessage: 'Hello, I want to ask about uniforms.',
  description: 'Uniforms for schools, colleges and hospitals in Kathmandu Valley, Nepal.',
  socialHeading: 'Social',
  accessibility: {
    mainNavigation: 'Main navigation',
    mobileNavigation: 'Mobile navigation',
    footerNavigation: 'Footer navigation',
    institutionList: 'Schools and institutions',
  },
  navigation: {
    home: 'Home',
    categories: 'Categories',
    about: 'About us',
    contact: 'Contact us',
    menu: 'Menu',
    close: 'Close menu',
    quote: 'Get in touch',
  },
  socials: {
    whatsapp: 'WhatsApp',
    facebook: 'Facebook',
    instagram: 'Instagram',
  },
} as const;

export const footerLinks = [
  { label: site.navigation.home, href: '/' },
  { label: site.navigation.categories, href: '/categories' },
  { label: site.navigation.about, href: '/about' },
  { label: site.navigation.contact, href: '/contact' },
];
