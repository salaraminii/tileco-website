export type SocialLink = {
  label: "Instagram" | "LinkedIn" | "Facebook";
  href: string | null;
};

// Keep these null until TileCo's official social profiles are confirmed.
export const socialLinks: SocialLink[] = [
  { label: "Instagram", href: null },
  { label: "LinkedIn", href: null },
  { label: "Facebook", href: null },
];
