/**
 * Photography. All files are free-licence Unsplash photos (https://unsplash.com/license),
 * stored locally in /public/images (full) and /public/textures (WebGL, 720px WebP).
 *
 * `representative: true` = stock image standing in for the client's own photography.
 * Replace with authentic clinic / doctor / patient photos before launch.
 * The doctor stand-in is labelled on screen so no visitor mistakes it for Dr. Dutta.
 */
export type Media = {
  key: string;
  alt: string;
  unsplashId: string;
  representative: boolean;
};

const m = (key: string, unsplashId: string, alt: string, representative = true): Media => ({
  key,
  alt,
  unsplashId,
  representative,
});

export const media = {
  clinicRoom: m("clinic-room", "1629909613654-28e377c37b09", "Bright dental treatment room with chair and equipment"),
  clinicRoom2: m("clinic-room-2", "1629909615184-74f495363b67", "Dental surgery with patient chair and monitors"),
  dentalChair: m("dental-chair", "1598256989800-fe5f95da9787", "Modern dental chair under a treatment light"),
  dentalExam: m("dental-exam", "1606811971618-4486d14f3f99", "Dentist examining a patient's teeth with a mirror"),
  dentalXray: m("dental-xray", "1588776814546-1ffcf47267a5", "Dentist reviewing dental X-ray images"),
  dentalScan: m("dental-scan", "1600170311833-c2cf5280ce49", "Digital dental scan shown on a tablet"),
  aligner: m("aligner", "1609840114035-3c981b782dfe", "Person fitting a clear dental aligner"),
  toothbrushes: m("toothbrushes", "1607613009820-a29f7bb81c04", "Bamboo toothbrushes in a glass"),
  consultation: m("consultation", "1631217868264-e5b90bb7e133", "Doctor discussing a treatment plan with a patient"),
  lobby: m("lobby", "1519494026892-80bbd2d6fd0d", "Clinic reception desk"),
  doctorStandIn: m("doctor-standin", "1594824476967-48c8b964273f", "Representative portrait of a doctor in scrubs"),
  smile1: m("smile-1", "1580489944761-15a19d654956", "Woman with a confident smile"),
  smile2: m("smile-2", "1531123897727-8f129e1688ce", "Portrait of a smiling woman"),
  portraitDark: m("portrait-dark", "1601412436009-d964bd02edbc", "Portrait in low-key lighting"),
  portrait3: m("portrait-3", "1524504388940-b1c1722653e1", "Editorial portrait against a dark background"),
  fitBarbell: m("fit-barbell", "1517836357463-d25dfeac3438", "Loaded barbell on a gym floor"),
  fitDeadlift: m("fit-deadlift", "1517963879433-6ad2b056d712", "Athlete lifting a barbell"),
  fitDumbbells: m("fit-dumbbells", "1534438327276-14e5300c3a48", "Rows of dumbbells in a gym"),
  fitMono: m("fit-mono", "1583454110551-21f2fa2afe61", "Hand gripping a dumbbell, black and white"),
  fitRopes: m("fit-ropes", "1599058917212-d750089bc07e", "Battle-rope training outdoors"),
  fitWoman: m("fit-woman", "1594381898411-846e7d193883", "Woman training in a gym"),
  fitCore: m("fit-core", "1571019613454-1cb2f99b2d8b", "Woman doing a core exercise on a mat"),
  fitGroup: m("fit-group", "1518611012118-696072aa579a", "Group floor workout in a studio"),
  yogaSunset: m("yoga-sunset", "1544367567-0f2fcb009e0b", "Yoga pose silhouetted at sunset"),
  meditation: m("meditation", "1506126613408-eca07ce68773", "Meditation at sunrise"),
  yogaClass: m("yoga-class", "1588286840104-8957b019727f", "Yoga class in a studio"),
  food1: m("food-1", "1490645935967-10de6ba17061", "Healthy bowl with vegetables and eggs"),
  food2: m("food-2", "1512621776951-a57141f2eefd", "Colourful salad bowl"),
  food3: m("food-3", "1494390248081-4e521a5940db", "Breakfast spread with fruit and oats"),
  gymBright: m("gym-bright", "1540497077202-7c8a3999166f", "Bright gym with equipment"),
} satisfies Record<string, Media>;

export const img = (x: Media) => `/images/${x.key}.jpg`;
export const tex = (x: Media) => `/textures/${x.key}.webp`;

/** Panels for the hero tunnel, ordered so clinical and lifestyle imagery alternate. */
export const tunnelMedia: Media[] = [
  media.clinicRoom, media.smile1, media.fitDeadlift, media.dentalScan, media.consultation,
  media.yogaSunset, media.dentalExam, media.fitDumbbells, media.smile2, media.dentalChair,
  media.food1, media.dentalXray, media.fitWoman, media.aligner, media.meditation,
  media.clinicRoom2, media.fitRopes, media.portraitDark, media.toothbrushes, media.fitMono,
];
