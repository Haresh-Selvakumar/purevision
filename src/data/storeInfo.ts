export interface StoreHourRow {
  days: string;
  hours: string;
}

export const PURE_VISION_STORE = {
  brandName: 'DAYNERA BY PURE VISION',
  shopName: 'Pure Vision Opticals',
  addressLine1: '5, Bazaar Main Rd, Meenatchi Sundareswarar Koil',
  addressLine2: 'Balaiah Garden, Madipakkam, Chennai, Tamil Nadu 600091',
  fullAddress:
    '5, Bazaar Main Rd, Meenatchi Sundareswarar Koil, Balaiah Garden, Madipakkam, Chennai, Tamil Nadu 600091',
  pincode: '600091',
  phoneDisplay: '098843 08700',
  phoneHref: 'tel:+919884308700',
  whatsappHref:
    'https://wa.me/919884308700?text=Hi%20Pure%20Vision%2C%20I%20would%20like%20assistance%20with%20DAYNERA%20eyewear.',
  mapsHref:
    'https://www.google.com/maps/search/?api=1&query=Pure+Vision+5+Bazaar+Main+Rd+Balaiah+Garden+Madipakkam+Chennai+600091',
  hoursSummary: 'Mon–Sat: 9:30 AM – 9:30 PM • Sun: 4:00 PM – 9:30 PM',
  weeklyHours: [
    { day: 'Monday', hours: '9:30 AM – 9:30 PM' },
    { day: 'Tuesday', hours: '9:30 AM – 9:30 PM' },
    { day: 'Wednesday', hours: '9:30 AM – 9:30 PM' },
    { day: 'Thursday', hours: '9:30 AM – 9:30 PM' },
    { day: 'Friday', hours: '9:30 AM – 9:30 PM' },
    { day: 'Saturday', hours: '9:30 AM – 9:30 PM' },
    { day: 'Sunday', hours: '4:00 PM – 9:30 PM' }
  ]
} as const;

export function getStoreOpenStatus(now: Date = new Date()): { isOpen: boolean; label: string } {
  const day = now.getDay(); // 0 = Sunday
  const minutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = day === 0 ? 16 * 60 : 9 * 60 + 30; // Sun 4:00 PM, Mon-Sat 9:30 AM
  const closeMinutes = 21 * 60 + 30; // 9:30 PM every day

  if (minutes >= openMinutes && minutes < closeMinutes) {
    return { isOpen: true, label: 'Open Now • Closes 9:30 PM' };
  }
  if (minutes < openMinutes) {
    return {
      isOpen: false,
      label: day === 0 ? 'Closed • Opens Today at 4:00 PM' : 'Closed • Opens Today at 9:30 AM'
    };
  }
  const nextIsSunday = day === 6;
  return {
    isOpen: false,
    label: nextIsSunday ? 'Closed • Opens Sunday 4:00 PM' : 'Closed • Opens Tomorrow 9:30 AM'
  };
}
