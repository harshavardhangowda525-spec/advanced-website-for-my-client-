import { media, type Media } from "./media";

/**
 * Fitness & content gallery.
 * Titles describe the photo only. No reels, captions or statistics have been supplied yet:
 * add `video` (an .mp4 in /public/reels) and `instagramUrl` for each real post.
 * When `video` is set, the viewer plays it; otherwise it shows the still with a clear label.
 */
export type Reel = {
  id: string;
  category: "Workouts" | "Nutrition" | "Mind & recovery" | "Lifestyle";
  title: string;
  media: Media;
  video?: string;
  instagramUrl?: string;
};

export const reelCategories = ["All", "Workouts", "Nutrition", "Mind & recovery", "Lifestyle"] as const;

export const reels: Reel[] = [
  { id: "r1", category: "Workouts", title: "Strength", media: media.fitDeadlift },
  { id: "r2", category: "Nutrition", title: "Fuel", media: media.food1 },
  { id: "r3", category: "Mind & recovery", title: "Stillness", media: media.meditation },
  { id: "r4", category: "Workouts", title: "Conditioning", media: media.fitRopes },
  { id: "r5", category: "Lifestyle", title: "Discipline", media: media.fitWoman },
  { id: "r6", category: "Mind & recovery", title: "Mobility", media: media.yogaSunset },
  { id: "r7", category: "Nutrition", title: "Colour on the plate", media: media.food2 },
  { id: "r8", category: "Workouts", title: "Core", media: media.fitCore },
];
