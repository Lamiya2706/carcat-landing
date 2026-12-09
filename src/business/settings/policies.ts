/**
 * Text of Settings › Privacy policy and Terms and conditions, as written in Figma (1 August 2026).
 * English is the source; az.ts holds the Azerbaijani. Paragraphs are separate entries.
 */
export type PolicySection = { title: string; paragraphs: string[] };
export type Policy = { title: string; intro: string[]; updated: string; sections: PolicySection[] };

export const PRIVACY_POLICY: Policy = {
  title: "Privacy Policy",
  intro: ["We keep data collection to the minimum needed to run your garage, remind you about maintenance and verify vehicle ownership."],
  updated: "Last updated 1 August 2026",
  sections: [
    {
      title: "1. What We Collect",
      paragraphs: [
        "Account details such as your phone number, first and last name and email address.",
        "Vehicle details you enter, including brand, model, year, plate number and service history.",
        "Identity data required for verification, such as your date of birth and FIN code or residence permit number.",
      ],
    },
    {
      title: "2. Why We Use It",
      paragraphs: [
        "To build your maintenance schedule and send reminders before a service is due.",
        "To confirm that a vehicle can be registered to you and to share only the details a workshop needs to complete a booking.",
      ],
    },
    {
      title: "3. Identity Data",
      paragraphs: [
        "Identity information is used solely to verify you. It is never used for marketing and never sold. Once verification is complete we retain only the confirmation result and a masked reference to your document.",
      ],
    },
    {
      title: "4. Sharing",
      paragraphs: [
        "We share your name, phone number and the relevant vehicle details with the service center you book, so they can prepare for your appointment.",
        "We do not sell personal data to third parties.",
      ],
    },
    {
      title: "5. Retention",
      paragraphs: ["We keep your records while your account is active. If you delete your account we remove personal data, keeping only what the law requires us to retain."],
    },
    {
      title: "6. Your Rights",
      paragraphs: [
        "You can view and edit your personal information at any time under My Information.",
        "You can request a copy of your data or ask us to delete your account from the Help Center.",
      ],
    },
  ],
};

export const TERMS: Policy = {
  title: "Terms of Service",
  intro: ["These terms explain what you can expect from CarCat and what we ask of you when you track maintenance and book service through the app."],
  updated: "Last updated 1 August 2026",
  sections: [
    {
      title: "1. Using CarCat",
      paragraphs: [
        "CarCat helps you record vehicles, follow maintenance schedules and book service appointments. You may use the app only for your own vehicles or vehicles you are authorised to manage.",
        "You must be at least 18 years old to create an account and register a vehicle.",
      ],
    },
    {
      title: "2. Your Account",
      paragraphs: [
        "Your account is tied to your phone number and protected by a PIN. Keep your PIN private - anyone with it can view your vehicle records.",
        "Tell us immediately if you believe someone else has accessed your account.",
      ],
    },
    {
      title: "3. Identity Verification",
      paragraphs: [
        "Before registering a vehicle we verify your identity using your national ID or residence permit details. This protects vehicle ownership records and keeps bookings accountable.",
        "You confirm that the information you provide is accurate and belongs to you.",
      ],
    },
    {
      title: "4. Maintenance Reminders",
      paragraphs: [
        "Maintenance intervals shown in the app are estimates based on manufacturer guidance, mileage and time. They are guidance, not a professional inspection.",
        "Always follow the advice of a qualified technician for the final decision on any repair.",
      ],
    },
    {
      title: "5. Bookings and Service Centers",
      paragraphs: [
        "Service is performed by independent partner centers. CarCat arranges the appointment; the workshop is responsible for the work carried out.",
        "Appointments can be rescheduled or cancelled in the app before the confirmed start time.",
      ],
    },
    {
      title: "6. Changes to These Terms",
      paragraphs: [
        "We may update these terms as the app evolves. If a change is material we will notify you in the app before it takes effect.",
        "Continuing to use CarCat after an update means you accept the revised terms.",
      ],
    },
  ],
};
