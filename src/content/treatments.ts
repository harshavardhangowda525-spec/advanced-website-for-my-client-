import { media, type Media } from "./media";

/**
 * `confirmed: true`  — named by patients in Google reviews (per client brief).
 * `confirmed: false` — listed in the brief as "potential, subject to clinic confirmation".
 *   These are shown with a visible "to be confirmed" label and are NOT presented as offered services.
 *   Flip to true (or delete) once the clinic confirms its catalogue.
 *
 * Descriptions are general patient education, written without outcome guarantees.
 * They must be reviewed by Dr. Dutta before launch.
 */
export type Treatment = {
  slug: string;
  title: string;
  short: string;
  confirmed: boolean;
  media: Media;
  summary: string;
  what: string[];
  note: string;
};

export const treatments: Treatment[] = [
  {
    slug: "root-canal-treatment",
    title: "Root Canal Treatment",
    short: "Root canal",
    confirmed: true,
    media: media.dentalXray,
    summary:
      "Removes infected or inflamed pulp from inside the tooth, then cleans, disinfects and seals the canals, with the aim of keeping the natural tooth.",
    what: [
      "Examination and X-ray to understand the tooth and its roots.",
      "Local anaesthesia, then access to the pulp chamber.",
      "Cleaning, shaping and disinfecting the root canals.",
      "Sealing the canals; a crown may be advised to protect the tooth.",
    ],
    note: "Number of visits depends on the tooth and is confirmed after examination.",
  },
  {
    slug: "tooth-extraction",
    title: "Tooth Extraction",
    short: "Extraction",
    confirmed: true,
    media: media.dentalChair,
    summary:
      "Removal of a tooth that cannot be saved, or that needs to come out for another clinical reason, carried out under local anaesthesia.",
    what: [
      "Assessment, usually with an X-ray.",
      "Local anaesthesia to numb the area.",
      "Gentle removal of the tooth.",
      "Aftercare instructions to support healing.",
    ],
    note: "Whether a tooth needs extraction is decided only after an in-person examination.",
  },
  {
    slug: "dental-fillings",
    title: "Dental Fillings",
    short: "Fillings",
    confirmed: true,
    media: media.dentalExam,
    summary:
      "Decayed or damaged tooth structure is removed and the cavity restored with a filling material chosen after examination.",
    what: [
      "Examination to find the extent of decay.",
      "Removal of decayed tooth structure.",
      "Restoration with a suitable filling material.",
      "Shaping and polishing so the bite feels natural.",
    ],
    note: "Material options are discussed at your appointment.",
  },
  {
    slug: "dental-implants",
    title: "Dental Implants",
    short: "Implants",
    confirmed: false,
    media: media.dentalScan,
    summary:
      "A titanium or ceramic post placed in the jawbone to support a replacement tooth, where clinically suitable.",
    what: ["Assessment of bone and gum health.", "Placement of the implant post.", "Healing period.", "Fitting of the crown."],
    note: "Availability at Endo Dental Clinic is to be confirmed.",
  },
  {
    slug: "cosmetic-dentistry",
    title: "Cosmetic Dentistry",
    short: "Cosmetic",
    confirmed: false,
    media: media.smile1,
    summary: "Treatments focused on the appearance of teeth and smile, planned after an examination.",
    what: ["Consultation about your goals.", "Examination.", "A plan discussing options and limits."],
    note: "Availability at Endo Dental Clinic is to be confirmed.",
  },
  {
    slug: "teeth-whitening",
    title: "Teeth Whitening",
    short: "Whitening",
    confirmed: false,
    media: media.smile2,
    summary: "Professionally supervised lightening of natural tooth colour. Results vary from person to person.",
    what: ["Check that teeth and gums are healthy first.", "Supervised whitening.", "Aftercare advice."],
    note: "Availability at Endo Dental Clinic is to be confirmed.",
  },
  {
    slug: "orthodontics",
    title: "Orthodontics",
    short: "Orthodontics",
    confirmed: false,
    media: media.aligner,
    summary: "Braces or clear aligners that move teeth gradually to improve alignment and bite.",
    what: ["Records and assessment.", "Treatment plan.", "Regular adjustment visits.", "Retention afterwards."],
    note: "Availability at Endo Dental Clinic is to be confirmed.",
  },
  {
    slug: "preventive-care",
    title: "Preventive Care",
    short: "Preventive",
    confirmed: false,
    media: media.toothbrushes,
    summary: "Regular examinations and professional cleaning to help find and prevent problems early.",
    what: ["Examination.", "Professional cleaning.", "Home-care advice."],
    note: "Availability at Endo Dental Clinic is to be confirmed.",
  },
  {
    slug: "restorative-dentistry",
    title: "Restorative Dentistry",
    short: "Restorative",
    confirmed: false,
    media: media.clinicRoom2,
    summary: "Repairing or replacing damaged or missing teeth, for example with crowns or bridges.",
    what: ["Examination.", "Discussion of restoration options.", "Preparation and fitting."],
    note: "Availability at Endo Dental Clinic is to be confirmed.",
  },
];

export const bookableTreatments = [
  "General consultation",
  ...treatments.filter((t) => t.confirmed).map((t) => t.title),
  "Something else (we'll discuss on the call)",
];
