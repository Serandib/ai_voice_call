import type { Company, Database } from "./types";

const createdAt = "2026-01-06T09:00:00.000Z";

function week(
  rows: { day: Company["hours"][number]["day"]; closed?: boolean; open?: string; close?: string }[],
): Company["hours"] {
  return rows.map((row) => ({
    day: row.day,
    closed: Boolean(row.closed),
    open: row.open ?? "09:00",
    close: row.close ?? "17:00",
  }));
}

export function seedCompanies(): Company[] {
  const dental: Company = {
    id: "co_northline",
    slug: "northline-dental",
    name: "Northline Dental",
    industry: "Dental clinic",
    phone: "+1 (415) 555-0142",
    address: "480 Market Street, Suite 200, San Francisco",
    timezone: "America/Los_Angeles",
    active: true,
    acceptAppointments: true,
    allowTransfer: true,
    transferNumber: "+1 (415) 555-0199",
    languages: ["en", "si"],
    greeting: {
      en: "I can help with appointments, our hours, and questions about your visit.",
      si: "හමුවීම්, අපේ වේලාවන් සහ ඔබේ පැමිණීම ගැන මට උදව් කළ හැක.",
    },
    about: {
      en: "Northline Dental is a Market Street studio for routine care, whitening, and same-day emergency visits.",
      si: "Northline Dental යනු Market Street හි සාමාන්‍ය පරීක්ෂණ, දත් සුදු කිරීම සහ එදිනම හදිසි ප්‍රතිකාර ලබා දෙන ස්ථානයකි.",
    },
    hours: week([
      { day: "mon", open: "08:00", close: "18:00" },
      { day: "tue", open: "08:00", close: "18:00" },
      { day: "wed", open: "08:00", close: "18:00" },
      { day: "thu", open: "08:00", close: "18:00" },
      { day: "fri", open: "08:00", close: "18:00" },
      { day: "sat", open: "09:00", close: "13:00" },
      { day: "sun", closed: true },
    ]),
    services: [
      {
        id: "svc_exam",
        name: { en: "Exam and cleaning", si: "පරීක්ෂණය සහ පිරිසිදු කිරීම" },
        description: {
          en: "A routine exam, cleaning, and any X-rays the dentist recommends.",
          si: "සාමාන්‍ය පරීක්ෂණයක්, පිරිසිදු කිරීමක් සහ දන්ත වෛද්‍යවරයා නිර්දේශ කරන එක්ස් කිරණ.",
        },
        price: "$180",
        duration: "about an hour",
      },
      {
        id: "svc_white",
        name: { en: "Whitening", si: "දත් සුදු කිරීම" },
        description: {
          en: "An in-office whitening visit.",
          si: "සායනය තුළ කරන දත් සුදු කිරීමේ හමුවීමක්.",
        },
        price: "$350",
        duration: "about 90 minutes",
      },
      {
        id: "svc_urgent",
        name: { en: "Emergency visit", si: "හදිසි පැමිණීම" },
        description: {
          en: "Same-day care for pain, a broken tooth, or a lost crown.",
          si: "වේදනාව, කැඩුණු දතක් හෝ ගැලවුණු ඔටුන්නක් සඳහා එදිනම ප්‍රතිකාර.",
        },
        price: "$95",
        duration: "about 30 minutes",
      },
    ],
    faqs: [
      {
        id: "faq_insurance",
        keywords: ["insurance", "dental plan", "coverage", "රක්ෂණ"],
        question: { en: "Do you accept insurance?", si: "රක්ෂණයක් භාර ගනීද?" },
        answer: {
          en: "We accept most major dental plans and can send a pre-treatment estimate. Any remainder is due at the visit.",
          si: "බොහෝ ප්‍රධාන දන්ත රක්ෂණ සැලසුම් අපි භාර ගනිමු. ඉතිරි මුදල හමුවීමේදී ගෙවිය යුතුය.",
        },
      },
      {
        id: "faq_parking",
        keywords: ["parking", "garage", "park", "වාහන"],
        question: { en: "Where do I park?", si: "මෝටර් රථය නවත්වන්නේ කොහේද?" },
        answer: {
          en: "The building garage is on Market Street. Bring your ticket and we will validate up to two hours.",
          si: "ගොඩනැගිල්ලේ වාහන නැවැත්වීම Market Street හි ඇත. ටිකට් පත ගෙන එන්න. පැය දෙකක් දක්වා අපි වලංගු කරමු.",
        },
      },
      {
        id: "faq_new",
        keywords: ["new patient", "first visit", "නව රෝගියා"],
        question: { en: "I'm a new patient. What should I bring?", si: "මම අලුත් රෝගියෙක්. මොනවද ගෙන ආ යුත්තේ?" },
        answer: {
          en: "Please arrive 15 minutes early with a photo ID and your insurance card.",
          si: "ඡායාරූප හැඳුනුම්පතක් සහ රක්ෂණ කාඩ්පතක් සමඟ විනාඩි 15 කට පෙර පැමිණෙන්න.",
        },
      },
      {
        id: "faq_cancel",
        keywords: ["cancellation policy", "late cancel", "cancel policy", "අවලංගු"],
        question: { en: "What is your cancellation policy?", si: "අවලංගු කිරීමේ ප්‍රතිපත්තිය කුමක්ද?" },
        answer: {
          en: "Cancellations need 24 hours' notice. A late cancellation may include a 50 dollar fee.",
          si: "අවලංගු කිරීම් සඳහා පැය 24 ක දැනුම්දීමක් අවශ්‍යයි. ප්‍රමාද වූ අවලංගු කිරීමකට ඩොලර් 50 ක ගාස්තුවක් ඇතුළත් විය හැක.",
        },
      },
    ],
    internalNotes: "Demo clinic line. Prices are the only fees the desk may quote.",
    createdAt,
    updatedAt: createdAt,
  };

  const hotel: Company = {
    id: "co_azure",
    slug: "azure-bay-hotel",
    name: "Azure Bay Hotel",
    industry: "Hotel",
    phone: "+94 11 555 0188",
    address: "12 Galle Face Drive, Colombo 03, Sri Lanka",
    timezone: "Asia/Colombo",
    active: true,
    acceptAppointments: true,
    allowTransfer: true,
    transferNumber: "+94 11 555 0100",
    languages: ["en", "si"],
    greeting: {
      en: "I can help with rooms, arrival times, and anything you need for your stay.",
      si: "කාමර, පැමිණීමේ වේලාවන් සහ ඔබේ නැවතීම ගැන මට උදව් කළ හැක.",
    },
    about: {
      en: "Azure Bay Hotel is a waterfront hotel in Colombo, with rooms, airport pickup, and a front desk that is open all night.",
      si: "Azure Bay Hotel කොළඹ මුහුදු වෙරළේ පිහිටි හෝටලයකි. කාමර, ගුවන්තොටුපළ ප්‍රවාහනය සහ රාත්‍රිය පුරා විවෘත වන පිළිගැනීමක් ඇත.",
    },
    hours: week([
      { day: "mon", open: "00:00", close: "23:59" },
      { day: "tue", open: "00:00", close: "23:59" },
      { day: "wed", open: "00:00", close: "23:59" },
      { day: "thu", open: "00:00", close: "23:59" },
      { day: "fri", open: "00:00", close: "23:59" },
      { day: "sat", open: "00:00", close: "23:59" },
      { day: "sun", open: "00:00", close: "23:59" },
    ]),
    services: [
      {
        id: "svc_room",
        name: { en: "Room reservation", si: "කාමර වෙන්කිරීම" },
        description: {
          en: "We hold a room under the guest name.",
          si: "අමුත්තාගේ නමින් කාමරයක් රඳවා තබමු.",
        },
        price: "Rates vary by date",
        duration: "",
      },
      {
        id: "svc_airport",
        name: { en: "Airport pickup", si: "ගුවන්තොටුපළ ප්‍රවාහනය" },
        description: {
          en: "A driver meets you at arrivals with a name card.",
          si: "රියදුරු පැමිණීමේ ශාලාවේ නම සහිත පුවරුවක් සමඟ බලා සිටී.",
        },
        price: "40 dollars each way",
        duration: "",
      },
      {
        id: "svc_late",
        name: { en: "Late checkout", si: "ප්‍රමාද වූ පිටවීම" },
        description: {
          en: "Keep the room until 2:00 PM when we have space.",
          si: "ඉඩ තිබේ නම් කාමරය ප.ව. 2.00 දක්වා තබා ගත හැක.",
        },
        price: "30 dollars",
        duration: "",
      },
    ],
    faqs: [
      {
        id: "faq_checkin",
        keywords: ["check-in", "check in", "checkin", "arrival", "checkout", "check-out", "ඇතුළු"],
        question: {
          en: "What time is check-in?",
          si: "ඇතුළු වන වේලාව කීයද?",
        },
        answer: {
          en: "Check-in is 2:00 PM. Check-out is 11:00 AM.",
          si: "ඇතුළු වීම ප.ව. 2.00 ටයි. පිටවීම පෙ.ව. 11.00 ටයි.",
        },
      },
      {
        id: "faq_breakfast",
        keywords: ["breakfast", "උදේ ආහාර"],
        question: { en: "Is breakfast included?", si: "උදේ ආහාරය ඇතුළත්ද?" },
        answer: {
          en: "Breakfast is included on bed-and-breakfast bookings and is served from 6:30 to 10:30 AM.",
          si: "උදේ ආහාරය ඇතුළත් වෙන්කිරීම් සඳහා පෙ.ව. 6.30 සිට 10.30 දක්වා සපයනු ලැබේ.",
        },
      },
      {
        id: "faq_pool",
        keywords: ["pool", "swimming", "පිහිනුම්"],
        question: { en: "When is the pool open?", si: "පිහිනුම් තටාකය විවෘත වන්නේ කවදාද?" },
        answer: {
          en: "The pool is open from 7:00 AM to 8:00 PM for hotel guests.",
          si: "පිහිනුම් තටාකය හෝටල් අමුත්තන් සඳහා පෙ.ව. 7.00 සිට ප.ව. 8.00 දක්වා විවෘතයි.",
        },
      },
      {
        id: "faq_hotel_cancel",
        keywords: ["cancellation", "cancel policy", "අවලංගු"],
        question: {
          en: "What is the cancellation policy?",
          si: "අවලංගු කිරීමේ ප්‍රතිපත්තිය කුමක්ද?",
        },
        answer: {
          en: "You can cancel without a fee until 48 hours before arrival.",
          si: "පැමිණීමට පැය 48 කට පෙර නොමිලේ අවලංගු කළ හැක.",
        },
      },
    ],
    internalNotes: "Demo hotel line. The desk is open all night.",
    createdAt,
    updatedAt: createdAt,
  };

  return [dental, hotel];
}

export function emptyDatabase(): Database {
  return { companies: seedCompanies(), calls: [], requests: [] };
}
