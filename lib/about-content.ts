export interface AboutStatItem {
  value: string;
  label: string;
}

export interface AboutTextItem {
  title: string;
  description: string;
}

export interface AboutMilestone {
  year: string;
  title: string;
  description: string;
}

export interface AboutPageContent {
  heroHeadline: string;
  heroHighlightedText: string;
  heroDescription: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;

  storyTitle: string;
  storyHighlightedWord: string;
  storyImage: string;
  storyContent: string;

  missionTitle: string;
  missionDescription: string;
  visionTitle: string;
  visionDescription: string;

  expertiseTitle: string;
  expertiseHighlightedWord: string;
  expertiseIntro: string;
  expertiseCards: AboutTextItem[];

  valuesTitle: string;
  valuesHighlightedWord: string;
  values: AboutTextItem[];

  teamTitle: string;
  teamHighlightedWord: string;
  teamDescription: string;

  workforceTitle: string;
  workforceDescription: string;
  workforceStats: AboutStatItem[];

  whyChooseTitle: string;
  whyChooseDescription: string;
  whyChooseCards: AboutTextItem[];

  timelineTitle: string;
  timelineHighlightedWord: string;
  milestones: AboutMilestone[];

  cultureTitle: string;
  cultureHighlightedWord: string;
  cultureCards: AboutTextItem[];

  trustTitle: string;
  trustHighlightedWord: string;
  trustDescription: string;
  trustItems: AboutTextItem[];

  ctaHeadline: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
}

export const defaultAboutContent: AboutPageContent = {
  heroHeadline: "Building the Foundation of",
  heroHighlightedText: "Ethical AI",
  heroDescription:
    "We unite world-class data specialists, engineers, and researchers to construct the critical data infrastructure that powers the next generation of safe, reliable, and equitable AI systems.",
  heroPrimaryCtaLabel: "Join Our Team",
  heroPrimaryCtaHref: "/careers",
  heroSecondaryCtaLabel: "Contact Us",
  heroSecondaryCtaHref: "/contact",

  storyTitle: "From a Small Lab to Global",
  storyHighlightedWord: "Impact",
  storyImage: "/images/about-team-latest.png",
  storyContent: [
    "Founded in 2014, Loopernode emerged from a critical realization within a small university research lab: the true bottleneck in modern machine learning wasn't a lack of computing power or sophisticated algorithms, but the severe scarcity of high-fidelity, ethically sourced training data.",
    "Today, we operate as a global enterprise partnering with the world's most ambitious AI laboratories and Fortune 150 companies. By converging an elite global workforce with proprietary, bank-grade secure annotation platforms, we provide the foundational intelligence layer required to build safe and scalable AI models.",
  ].join("\n\n"),

  missionTitle: "Our Mission",
  missionDescription:
    "To engineer the world's most accurate and ethically sourced ground truth, accelerating the deployment of safe, robust, and transformative artificial intelligence across every major industry.",
  visionTitle: "Our Vision",
  visionDescription:
    "A future where AI systems operate seamlessly and equitably, grounded in training data that authentically captures the full diversity, nuance, and complexity of human experience.",

  expertiseTitle: "Our Core AI Data",
  expertiseHighlightedWord: "Expertise",
  expertiseIntro:
    "As a premier provider of AI data services, Loopernode bridges the gap between raw information and intelligent systems. We specialize in comprehensive data processing and human-in-the-loop AI workflows designed for scale, security, and precision.",
  expertiseCards: [
    {
      title: "Precision Data Annotation Services",
      description:
        "High-quality AI training data is the bedrock of machine learning. Our expert teams deliver pixel-perfect data annotation and data labeling across modalities. From bounding boxes for computer vision data to complex semantic segmentation and LiDAR point cloud tagging, we ensure your models learn from the most accurate ground truth available.",
    },
    {
      title: "NLP & LLM Data Solutions",
      description:
        "Powering the next generation of generative AI requires nuanced language understanding. Our NLP data services encompass text classification, named entity recognition (NER), sentiment analysis, and RLHF (Reinforcement Learning from Human Feedback). We process complex machine learning data to help foundation models understand context, tone, and intent globally.",
    },
  ],

  valuesTitle: "The Values That",
  valuesHighlightedWord: "Drive Us",
  values: [
    {
      title: "Innovation",
      description:
        "We constantly push the boundaries of data processing, developing new methodologies to tackle the most complex ML challenges.",
    },
    {
      title: "Integrity",
      description:
        "Ethical data sourcing and strict privacy controls are non-negotiable. We build AI foundation models the right way.",
    },
    {
      title: "Excellence",
      description:
        "We pursue 99.9% accuracy as a baseline, not a goal. Quality is embedded in every step of our workflow.",
    },
    {
      title: "Collaboration",
      description:
        "We operate as an extension of your team, fostering transparent communication and tight feedback loops.",
    },
    {
      title: "Security",
      description:
        "We protect your proprietary data with military-grade encryption, secure facilities, and stringent access controls.",
    },
    {
      title: "Impact",
      description:
        "We measure our success by the positive societal impact and technological advancements achieved by our clients' models.",
    },
  ],

  teamTitle: "Meet the",
  teamHighlightedWord: "Experts",
  teamDescription:
    "Guided by industry veterans with deep expertise in machine learning, data science, and enterprise operations.",

  workforceTitle: "A Truly Global Workforce",
  workforceDescription:
    "Our diversity is our strength. We employ subject matter experts across the globe to ensure cultural nuance and linguistic accuracy in every dataset.",
  workforceStats: [
    { value: "500+", label: "Team Members" },
    { value: "50+", label: "Countries Represented" },
    { value: "30+", label: "Languages Supported" },
  ],

  whyChooseTitle: "Why Enterprises Choose Loopernode",
  whyChooseDescription:
    "Delivering secure, scalable, and highly accurate AI data services that drive tangible business value for Fortune 500 companies and cutting-edge research labs.",
  whyChooseCards: [
    {
      title: "Uncompromising Data Security",
      description:
        "Strict access controls, SOC2-compliant facilities, and secure VPNs ensure your proprietary data never leaves safe environments.",
    },
    {
      title: "Rigorous Quality Processes",
      description:
        "Multi-stage QA, consensus algorithms, and expert validation guarantee 99.9%+ accuracy across all data labeling tasks.",
    },
    {
      title: "Deep Industry Expertise",
      description:
        "Subject matter experts serving Healthcare, Automotive, Finance, Retail, and autonomous systems with domain-specific knowledge.",
    },
    {
      title: "Rapid Scalability",
      description:
        "Our global workforce structure allows us to seamlessly scale from pilot projects to millions of annotations without sacrificing quality.",
    },
  ],

  timelineTitle: "A Decade of",
  timelineHighlightedWord: "Innovation",
  milestones: [
    {
      year: "2014",
      title: "The Beginning",
      description:
        "Founded by AI researchers determined to solve the industry-wide bottleneck of low-fidelity training data.",
    },
    {
      year: "2016",
      title: "First Enterprise Client",
      description:
        "Partnered with our first Fortune 150 client, scaling our operations to 100 specialized data experts.",
    },
    {
      year: "2023",
      title: "100M Datasets Milestone",
      description:
        "Crossed the threshold of delivering 100 million meticulously verified ground-truth data points globally.",
    },
    {
      year: "2024",
      title: "Generative AI Integration",
      description:
        "Engineered proprietary RLHF pipelines to safely align and fine-tune next-generation Large Language Models.",
    },
    {
      year: "2025",
      title: "The Future",
      description:
        "Aggressively expanding our multimodal capabilities to power the incoming wave of embodied AI and robotics.",
    },
  ],

  cultureTitle: "Our Corporate",
  cultureHighlightedWord: "Culture",
  cultureCards: [
    {
      title: "Continuous Learning",
      description:
        "Stagnation is anathema in the AI sector. We actively sponsor advanced certifications, fund internal R&D incubators, and mandate dedicated time for our teams to explore bleeding-edge ML literature.",
    },
    {
      title: "Diversity & Inclusion",
      description:
        "Equitable algorithms demand equitable origins. We systematically recruit across underrepresented demographics to dismantle echo chambers and build a workforce as varied as the data we process.",
    },
    {
      title: "Work-Life Harmony",
      description:
        "Burnout destroys innovation. We enforce mandatory downtime, champion asynchronous remote-first collaboration, and provide aggressive wellness subsidies to keep our top-tier talent performing optimally.",
    },
  ],

  trustTitle: "Why Industry Leaders",
  trustHighlightedWord: "Trust Us",
  trustDescription:
    "We transcend the role of a traditional data vendor to become an integrated extension of your MLOps team. By combining bank-grade infrastructure with transparent, highly agile workflows, we de-risk the data pipeline for the world's most ambitious technology organizations.",
  trustItems: [
    {
      title: "Data Security & Confidentiality",
      description:
        "Air-gapped annotation environments and legally binding non-disclosures to secure your core intellectual property.",
    },
    {
      title: "Proven Track Record",
      description:
        "A flawless history of deploying over 100+ mission-critical enterprise datasets exactly on schedule.",
    },
    {
      title: "Flexible Scaling",
      description:
        "Instantly provision thousands of specialized annotators to absorb sudden spikes in data volume.",
    },
    {
      title: "Dedicated Support",
      description:
        "Direct integration with elite technical project managers who monitor KPIs and resolve edge-cases proactively.",
    },
  ],

  ctaHeadline: "Partner with Loopernode",
  ctaDescription:
    "Ready to build the next generation of intelligent systems? Let's discuss how our data solutions can accelerate your AI roadmap.",
  ctaPrimaryLabel: "Contact Sales",
  ctaPrimaryHref: "/contact",
  ctaSecondaryLabel: "Explore Careers",
  ctaSecondaryHref: "/careers",
};

function mergeItemList<T>(saved: unknown, fallback: T[]): T[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return fallback;
  }
  return saved as T[];
}

export function mergeAboutContent(raw: Record<string, unknown> | null | undefined): AboutPageContent {
  if (!raw || typeof raw !== "object") {
    return defaultAboutContent;
  }

  const pickString = (key: keyof AboutPageContent): string => {
    const value = raw[key];
    return typeof value === "string" && value.trim().length > 0
      ? value
      : (defaultAboutContent[key] as string);
  };

  return {
    heroHeadline: pickString("heroHeadline"),
    heroHighlightedText: pickString("heroHighlightedText"),
    heroDescription: pickString("heroDescription"),
    heroPrimaryCtaLabel: pickString("heroPrimaryCtaLabel"),
    heroPrimaryCtaHref: pickString("heroPrimaryCtaHref"),
    heroSecondaryCtaLabel: pickString("heroSecondaryCtaLabel"),
    heroSecondaryCtaHref: pickString("heroSecondaryCtaHref"),

    storyTitle: pickString("storyTitle"),
    storyHighlightedWord: pickString("storyHighlightedWord"),
    storyImage: pickString("storyImage"),
    storyContent: pickString("storyContent"),

    missionTitle: pickString("missionTitle"),
    missionDescription: pickString("missionDescription"),
    visionTitle: pickString("visionTitle"),
    visionDescription: pickString("visionDescription"),

    expertiseTitle: pickString("expertiseTitle"),
    expertiseHighlightedWord: pickString("expertiseHighlightedWord"),
    expertiseIntro: pickString("expertiseIntro"),
    expertiseCards: mergeItemList(raw.expertiseCards, defaultAboutContent.expertiseCards),

    valuesTitle: pickString("valuesTitle"),
    valuesHighlightedWord: pickString("valuesHighlightedWord"),
    values: mergeItemList(raw.values, defaultAboutContent.values),

    teamTitle: pickString("teamTitle"),
    teamHighlightedWord: pickString("teamHighlightedWord"),
    teamDescription: pickString("teamDescription"),

    workforceTitle: pickString("workforceTitle"),
    workforceDescription: pickString("workforceDescription"),
    workforceStats: mergeItemList(raw.workforceStats, defaultAboutContent.workforceStats),

    whyChooseTitle: pickString("whyChooseTitle"),
    whyChooseDescription: pickString("whyChooseDescription"),
    whyChooseCards: mergeItemList(raw.whyChooseCards, defaultAboutContent.whyChooseCards),

    timelineTitle: pickString("timelineTitle"),
    timelineHighlightedWord: pickString("timelineHighlightedWord"),
    milestones: mergeItemList(raw.milestones, defaultAboutContent.milestones),

    cultureTitle: pickString("cultureTitle"),
    cultureHighlightedWord: pickString("cultureHighlightedWord"),
    cultureCards: mergeItemList(raw.cultureCards, defaultAboutContent.cultureCards),

    trustTitle: pickString("trustTitle"),
    trustHighlightedWord: pickString("trustHighlightedWord"),
    trustDescription: pickString("trustDescription"),
    trustItems: mergeItemList(raw.trustItems, defaultAboutContent.trustItems),

    ctaHeadline: pickString("ctaHeadline"),
    ctaDescription: pickString("ctaDescription"),
    ctaPrimaryLabel: pickString("ctaPrimaryLabel"),
    ctaPrimaryHref: pickString("ctaPrimaryHref"),
    ctaSecondaryLabel: pickString("ctaSecondaryLabel"),
    ctaSecondaryHref: pickString("ctaSecondaryHref"),
  };
}
