export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  technologies: string[];
  thumbnail: string;
  thumbnailAlt: string;
  featured?: boolean;
  /** Set a real URL when deployed; leave null when in concept/development so no fake links are rendered */
  liveUrl: string | null;
  /** Set a real repository URL when published; leave null until configured */
  githubUrl: string | null;
  statusNote: string;
}

export type DesignCategory =
  | 'All'
  | 'Logo Design'
  | 'Poster Design'
  | 'Branding'
  | 'Social Media Design'
  | 'Creative Artwork'
  | 'Advertising Design';

export interface DesignWorkItem {
  id: string;
  title: string;
  category: Exclude<DesignCategory, 'All'>;
  year: string;
  description: string;
  clientOrConcept: string;
  image?: string;
  svgVariant?: 'logo-grid' | 'creative-waves' | 'ad-typography';
}

export interface VideoWorkItem {
  id: string;
  title: string;
  format: string;
  duration: string;
  description: string;
  thumbnail?: string;
  svgVariant?: 'showreel-motion' | 'story-cut';
  /** Replace with a real YouTube watch or embed URL when published */
  youtubeUrl: string | null;
  tools: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  discipline: string;
  description: string;
  iconKey: 'html' | 'css' | 'web' | 'ai' | 'design' | 'video';
}

export interface SocialLinkConfig {
  platform: 'Instagram' | 'LinkedIn' | 'GitHub' | 'YouTube';
  handlePlaceholder: string;
  url: string | null;
}

export const PORTFOLIO_CONFIG = {
  brandName: 'BIRAT',
  brandLogo: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_8.44.18_PM_971982a2.jpeg',
  fullName: 'Birat Sukla Baidya',
  email: 'biratbaidy67@gmail.com',
  titles: ['Web Developer', 'Graphic Designer', 'AI Creator', 'Video Editor'],
  heroPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_8.48.56_PM_fc048410.jpeg',
  aboutPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_8.44.18_PM_971982a2.jpeg',
  /**
   * Optional: Set a Formspree or Web3Forms endpoint URL here when deploying as a static site
   * (e.g., "https://formspree.io/f/your-id"). When null, the Contact Form uses the Express backend
   * if available, or seamlessly opens a pre-filled email draft via mailto:.
   */
  staticFormEndpoint: null as string | null,
};

export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'html',
    name: 'HTML',
    discipline: 'Semantic Markup',
    description:
      'Clean, accessible HTML5 document structure built for search engines, screen readers, and modern web standards.',
    iconKey: 'html',
  },
  {
    id: 'css',
    name: 'CSS',
    discipline: 'Visual Architecture',
    description:
      'Responsive grid systems, fluid typography, subtle glassmorphism, and motion craft across every screen size.',
    iconKey: 'css',
  },
  {
    id: 'web-development',
    name: 'Web Development',
    discipline: 'Interactive Engineering',
    description:
      'Building fast, component-driven web applications with React, modern JavaScript/TypeScript, and thoughtful UX.',
    iconKey: 'web',
  },
  {
    id: 'ai',
    name: 'Artificial Intelligence (AI)',
    discipline: 'Creative Intelligence',
    description:
      'Exploring generative models, multimodal workflows, and practical AI-assisted tools that amplify human creativity.',
    iconKey: 'ai',
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    discipline: 'Brand & Visual Systems',
    description:
      'Crafting minimalist identities, Swiss-inspired posters, social media visuals, and cohesive typographic layouts.',
    iconKey: 'design',
  },
  {
    id: 'video-editing',
    name: 'Video Editing',
    discipline: 'Rhythm & Storytelling',
    description:
      'Shaping pacing, visual continuity, sound atmosphere, and clean color framing for compelling digital stories.',
    iconKey: 'video',
  },
];

/**
 * Reusable Project Data Array:
 * Add new project objects here and they automatically render in the Projects section.
 */
export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'ascend-studio',
    name: 'ASCEND STUDIO',
    subtitle: 'Featured Concept · Education & Creative Technology',
    description:
      'Ascend Studio is a creative educational concept focused on practical learning, creativity, technology, English communication and artificial intelligence.',
    technologies: ['HTML', 'CSS', 'Web Development', 'Artificial Intelligence (AI)', 'Graphic Design'],
    thumbnail: '/src/assets/images/project_ascend_studio_1795878333834.jpg',
    thumbnailAlt: 'Minimalist workspace showcasing the Ascend Studio educational concept interface',
    featured: true,
    liveUrl: null,
    githubUrl: null,
    statusNote: 'Concept in active development — URLs configurable in portfolioData.ts',
  },
];

export const DESIGN_CATEGORIES: DesignCategory[] = [
  'All',
  'Logo Design',
  'Poster Design',
  'Branding',
  'Social Media Design',
  'Creative Artwork',
  'Advertising Design',
];

export const DESIGN_GALLERY_DATA: DesignWorkItem[] = [
  {
    id: 'design-aurum-branding',
    title: 'Monolith Identity System',
    category: 'Branding',
    year: '2026',
    clientOrConcept: 'Editorial Identity Concept',
    description:
      'Tactile monochrome stationery system pairing Swiss typographic grids with embossed matte black cards and cotton paper stock.',
    image: '/src/assets/images/design_brand_monolith_1795878334683.jpg',
  },
  {
    id: 'design-kinetic-poster',
    title: 'Geometric Form Study 01',
    category: 'Poster Design',
    year: '2026',
    clientOrConcept: 'Exhibition Poster Series',
    description:
      'Minimalist architectural poster exploring radial balance, stark black-and-white contrast, and disciplined Swiss grid rhythm.',
    image: '/src/assets/images/design_poster_kinetic_1795878333741.jpg',
  },
  {
    id: 'design-prism-social',
    title: 'Refraction Launch Visuals',
    category: 'Social Media Design',
    year: '2026',
    clientOrConcept: 'Digital Product Campaign',
    description:
      'High-contrast product campaign artwork combining frosted geometric glass forms with dark architectural lighting.',
    image: '/src/assets/images/design_social_campaign_1795878334076.jpg',
  },
  {
    id: 'design-birat-monogram',
    title: 'B / Architectural Mark',
    category: 'Logo Design',
    year: '2026',
    clientOrConcept: 'BIRAT Personal Identity',
    description:
      'Precision-constructed geometric monogram built on a 1:8 modular grid for crisp legibility from 16px favicons to large-format print.',
    svgVariant: 'logo-grid',
  },
  {
    id: 'design-harmonic-artwork',
    title: 'Harmonic Field Study',
    category: 'Creative Artwork',
    year: '2026',
    clientOrConcept: 'Generative Visual Series',
    description:
      'Monochrome vector interference composition exploring acoustic wave cadence and negative space balance.',
    svgVariant: 'creative-waves',
  },
  {
    id: 'design-editorial-ad',
    title: 'Clarity Through Craft',
    category: 'Advertising Design',
    year: '2026',
    clientOrConcept: 'Print & Digital Key Visual',
    description:
      'Minimalist typographic advertisement layout engineered for instant visual hierarchy and calm editorial authority.',
    svgVariant: 'ad-typography',
  },
];

export const AI_PILLARS = [
  {
    index: '01',
    title: 'AI Creativity',
    description:
      'Blending human artistic direction with generative intelligence to explore new visual languages, concepts, and interactive narratives.',
  },
  {
    index: '02',
    title: 'AI-Powered Projects',
    description:
      'Designing practical digital experiences where language, voice, and vision models feel natural, unobtrusive, and genuinely useful.',
  },
  {
    index: '03',
    title: 'AI Tools and Experiments',
    description:
      'Testing multimodal workflows—such as pointing at an image and speaking natural edits—to turn complex tools into intuitive creative brushes.',
  },
  {
    index: '04',
    title: 'Innovative Digital Solutions',
    description:
      'Bridging clean front-end architecture with thoughtful AI capabilities to solve real communication and learning challenges.',
  },
  {
    index: '05',
    title: 'Future Technology',
    description:
      'Studying how real-time voice interfaces, spatial computing, and multimodal reasoning are reshaping how people build on the web.',
  },
  {
    index: '06',
    title: 'Creative AI Applications',
    description:
      'Integrating AI thoughtfully into educational concepts like Ascend Studio, design ideation, and rapid creative prototyping.',
  },
];

/**
 * Reusable Video Portfolio Array:
 * Replace youtubeUrl with a real YouTube link when ready to publish each film.
 */
export const VIDEO_GALLERY_DATA: VideoWorkItem[] = [
  {
    id: 'video-monochrome-grade',
    title: 'Atmospheric Storytelling & Color Study',
    format: 'Editorial Cut · 16:9',
    duration: '01:45',
    description:
      'A visual pacing and monochrome tonal study focused on rhythm, ambient stillness, and intentional frame transitions.',
    thumbnail: '/src/assets/images/video_reel_cinema_1795878335047.jpg',
    youtubeUrl: null,
    tools: ['Video Editing', 'Color Grading', 'Sound Design'],
  },
  {
    id: 'video-ascend-concept-reel',
    title: 'Ascend Studio — Concept Motion Teaser',
    format: 'Motion Typography · 16:9',
    duration: '00:58',
    description:
      'Minimalist kinetic typography piece introducing the philosophy of practical learning, communication, and AI creativity.',
    svgVariant: 'showreel-motion',
    youtubeUrl: null,
    tools: ['Motion Design', 'Editorial Pacing', 'Typography'],
  },
  {
    id: 'video-visual-essay',
    title: 'Design in Silence — Visual Essay',
    format: 'Short Documentary Cut · 16:9',
    duration: '02:20',
    description:
      'Exploring how minimalist visual framing and measured audio intervals create clarity in modern digital storytelling.',
    svgVariant: 'story-cut',
    youtubeUrl: null,
    tools: ['Narrative Cut', 'Audio Sync', 'Visual Framing'],
  },
];

/**
 * Social Links Configuration:
 * Add your real profile URLs here when ready; null displays an honest "Not yet linked" state.
 */
export const SOCIAL_LINKS: SocialLinkConfig[] = [
  { platform: 'Instagram', handlePlaceholder: 'Configure Instagram URL', url: null },
  { platform: 'LinkedIn', handlePlaceholder: 'Configure LinkedIn URL', url: null },
  { platform: 'GitHub', handlePlaceholder: 'Configure GitHub URL', url: null },
  { platform: 'YouTube', handlePlaceholder: 'Configure YouTube URL', url: null },
];
