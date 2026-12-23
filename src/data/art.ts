import artEngine from '../assets/art/art-engine.webp';
import insightAgenticAi from '../assets/art/insight-agentic-ai.webp';
import insightDigitalization from '../assets/art/insight-digitalization.webp';
import insightExperience from '../assets/art/insight-experience.webp';
import nodeAbout from '../assets/art/node-about.webp';
import nodeContact from '../assets/art/node-contact.webp';
import nodeInsights from '../assets/art/node-insights.webp';
import nodeServices from '../assets/art/node-services.webp';
import nodeStart from '../assets/art/node-start.webp';
import nodeWork from '../assets/art/node-work.webp';
import serviceAgenticAi from '../assets/art/service-agentic-ai-solutions.webp';
import serviceBusinessDigitalization from '../assets/art/service-business-digitalization.webp';
import serviceCreative from '../assets/art/service-creative-digital-experiences.webp';
import serviceStrategy from '../assets/art/service-strategy-consulting.webp';
import serviceTechnology from '../assets/art/service-technology-solutions.webp';
import serviceTransformation from '../assets/art/service-digital-transformation.webp';
import workAutomation from '../assets/art/work-automation.webp';
import workBrand from '../assets/art/work-brand.webp';
import workCampaign from '../assets/art/work-campaign.webp';
import workInvitation from '../assets/art/work-invitation.webp';

/**
 * One family of illustrations: each service, project and article is a small
 * sculptural engine in porcelain, frosted glass and the two brand colours.
 */
export const art = {
  artEngine,
  insightAgenticAi,
  insightDigitalization,
  insightExperience,
  serviceAgenticAi,
  serviceBusinessDigitalization,
  serviceCreative,
  serviceStrategy,
  serviceTechnology,
  serviceTransformation,
  workAutomation,
  workBrand,
  workCampaign,
  workInvitation,
};

/** The object on each homepage node, keyed by nav id. */
export const nodeArt: Record<string, string> = {
  about: nodeAbout,
  services: nodeServices,
  work: nodeWork,
  insights: nodeInsights,
  contact: nodeContact,
  'start-a-project': nodeStart,
};
