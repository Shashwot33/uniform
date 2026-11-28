export const site = {
  brand: '[Brand]',
  city: '[City]',
  phone: '[phone]',
  whatsapp: '[digits only with country code]',
  email: '[email]',
  address: '[address]',
  hours: '[hours]',
  facebook: '[facebook url]',
  instagram: '[instagram url]',
  mapEmbedUrl: '[google maps embed url]',
  year: '2026',
  whatsappMessage: 'Hello, I want to ask about uniforms.',
  description: 'Uniforms for schools, colleges and hospitals in [City].',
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
