import { AboutSection } from "@/components/landing/about-section";
import { CtaSection } from "@/components/landing/cta-section";
import { DocumentsSection } from "@/components/landing/documents-section";
import { FaqSection } from "@/components/landing/faq-section";
import { HelpSection } from "@/components/landing/help-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { PrivacySection } from "@/components/landing/privacy-section";
import { RolesSection } from "@/components/landing/roles-section";
import { SetuSection } from "@/components/landing/setu-section";
import { WorkflowSection } from "@/components/landing/workflow-section";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <DocumentsSection />
      <HowItWorksSection />
      <SetuSection />
      <WorkflowSection />
      <RolesSection />
      <PrivacySection />
      <FaqSection />
      <HelpSection />
      <CtaSection />
    </>
  );
}
