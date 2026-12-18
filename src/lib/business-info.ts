export const COMPANY_NAME = "AL MAWASIM DECOR & CURTAINS LLC";

export const SHOWROOM_ADDRESS = {
  streetAddress: "Building 99, Shop 3, Al Marta'shah St, Mohamed Bin Zayed City ME10",
  addressLocality: "Abu Dhabi",
  addressRegion: "Abu Dhabi",
  addressCountry: "AE",
};

const showroomAddressText = `${SHOWROOM_ADDRESS.streetAddress}, ${SHOWROOM_ADDRESS.addressLocality}, UAE`;

export const BUSINESS_HOURS = {
  label: "Monday–Sunday: 8:00 AM–10:00 PM",
  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  opens: "08:00",
  closes: "22:00",
};

export const DEFAULT_BUSINESS_CONTACT = {
  address: `${showroomAddressText} – Behind Kallayi Palace Restaurant.`,
  email: "almawasimdecorcurtain@gmail.com",
  phone1: "+971 56 677 3793",
  phone2: "",
  workingHours: BUSINESS_HOURS.label,
  whatsapp: "https://wa.me/971566773793",
};

export function isShowroomAddress(address: string) {
  const normalize = (value: string) => value.replace(/[\s,.–—-]+/g, " ").trim().toLowerCase();
  const normalized = normalize(address);
  return normalized === normalize(DEFAULT_BUSINESS_CONTACT.address) ||
    normalized === normalize(showroomAddressText);
}

export function isConfirmedBusinessSchedule(hours: string) {
  const normalize = (value: string) => value.toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, "")
    .replace(/sunday[:,]/, "sunday");
  return normalize(hours) === normalize(BUSINESS_HOURS.label);
}
