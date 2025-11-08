/**
 * Interface for Hero section data
 */
export interface HeroSectionData {
  title: string;
  subtitle: string;
  description: string;
  ctaButton: {
    text: string;
    onClick: () => void;
  };
  backgroundImage: string;
}

/**
 * Interface for About section data
 */
export interface AboutSectionData {
  title: string;
  content: string;
  mission: string;
}

/**
 * Interface for Mission & Vision data
 */
export interface MissionVisionData {
  mission: {
    title: string;
    description: string;
  };
  vision: {
    title: string;
    description: string;
  };
}

/**
 * Interface for Core Value item
 */
export interface CoreValue {
  id: string;
  icon: string;
  title: string;
  description: string;
}

/**
 * Interface for Impact statistic
 */
export interface ImpactStat {
  id: string;
  icon: string;
  value: string;
  label: string;
}

/**
 * Interface for Gallery media item
 */
export interface MediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  alt: string;
  thumbnail?: string;
}

/**
 * Interface for Gallery section data
 */
export interface GallerySectionData {
  media: MediaItem[];
  video?: {
    url: string;
    thumbnail: string;
    title: string;
  };
}

/**
 * Interface for CTA button
 */
export interface CTAButton {
  id: string;
  text: string;
  icon: string;
  variant: "primary" | "secondary";
  onClick: () => void;
}

/**
 * Interface for CTA section data
 */
export interface CTASectionData {
  title: string;
  buttons: CTAButton[];
}

/**
 * Main interface for About Us page data
 */
export interface AboutUsData {
  hero: HeroSectionData;
  about: AboutSectionData;
  missionVision: MissionVisionData;
  coreValues: CoreValue[];
  impactStats: ImpactStat[];
  gallery: GallerySectionData;
  cta: CTASectionData;
}
