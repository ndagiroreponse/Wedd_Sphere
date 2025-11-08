"use client";

import React, { JSX } from "react";
import {
  HeroSection,
  AboutSection,
  MissionVisionSection,
  CoreValuesSection,
  ImpactSection,
  GallerySection,
  CTASection,
} from "@/components/home/about";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { ErrorState } from "./ErrorState";
import { useAboutUsData } from "@/hooks/use-about";
import TeamSection from "../TeamSection";

/**
 * Main About Us component that displays the company information and values
 * @component
 * @returns {JSX.Element} About Us page component
 */
const AboutUsComponent: React.FC = (): JSX.Element => {
  const { data, isLoading, error, refetch } = useAboutUsData();

  /**
   * Handle retry fetching data
   */
  const handleRetry = (): void => {
    try {
      refetch();
    } catch (error) {
      console.error("Failed to retry fetching data:", error);
    }
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return <ErrorState error={error} onRetry={handleRetry} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <HeroSection
        title={data.hero.title}
        subtitle={data.hero.subtitle}
        description={data.hero.description}
        ctaButton={data.hero.ctaButton}
        backgroundImage={data.hero.backgroundImage}
      />

      <AboutSection
        title={data.about.title}
        content={data.about.content}
        mission={data.about.mission}
      />

      <MissionVisionSection
        mission={data.missionVision.mission}
        vision={data.missionVision.vision}
      />

      <CoreValuesSection values={data.coreValues} />

      <ImpactSection stats={data.impactStats} />

      <GallerySection media={data.gallery.media} video={data.gallery.video} />

      <TeamSection />

      <CTASection title={data.cta.title} buttons={data.cta.buttons} />
    </div>
  );
};

export default AboutUsComponent;
