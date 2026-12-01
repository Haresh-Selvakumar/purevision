/** Edit this file to update the brand and shop details throughout the website. */
export const brand = {
  name: 'Daynera',
  provisional: true,
  attribution: 'By Pure Vision',
  store: {
    name: 'Pure Vision',
    address: '', // Full street address, city, state and PIN code
    city: '',
    postcode: '',
    mapsUrl: '', // Paste a verified https://maps.google.com or maps.app.goo.gl link
    phone: '', // International format, for example +91 followed by the number
    whatsapp: '', // Country code and digits only; do not include + or spaces
    email: '',
    hours: '', // For example: Mon–Sat, followed by the actual opening hours
    services: [] as string[], // Only add services the shop has confirmed
  },
};
export const safeMapUrl = /^https:\/\/(maps\.app\.goo\.gl|maps\.google\.com|www\.google\.com|goo\.gl)(\/|$)/.test(brand.store.mapsUrl) ? brand.store.mapsUrl : '';
