/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { generatePageMetadata } from '@/lib/metadata';
import {
  BrainCircuit, Eye, Lightbulb, ShieldCheck, Star, Users,
  Zap, CheckCircle, Lock, TrendingUp, HeadphonesIcon, Target,
  Globe2, Building2, Languages, ArrowRight, Heart
} from 'lucide-react';

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

import { Hero } from '@/components/sections/hero';
import { SectionTitle } from '@/components/sections/section-title';
import { FeatureCard } from '@/components/sections/feature-card';
import { Timeline } from '@/components/sections/timeline';
import { CTABanner } from '@/components/sections/cta-banner';
import { FadeUp, StaggerContainer, StaggerItem, FadeIn } from '@/components/animations/motion-wrapper';

import { teamMembers as hardcodedTeam } from '@/content/team';
import { getGlobalContent } from '@/app/actions/content';
import { mergeAboutContent } from '@/lib/about-content';

import prisma from '@/lib/prisma';

export const metadata = generatePageMetadata({
  title: 'About Us | Loopernode',
  description: 'Learn about Loopernode, our mission, vision, and the global team dedicated to providing high-quality AI training data for intelligent systems.',
  path: '/about'
});


export const dynamic = "force-dynamic";

const parseImageUrl = (url: string) => {
  if (!url) return url;

  // Clean up any accidental whitespace
  url = url.trim();

  // Handle Google Drive links
  if (url.includes('drive.google.com/file/d/')) {
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/uc?export=view&id=${match[1]}`;
    }
  }

  // Ensure it's either an absolute URL or a relative path
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
    return ''; // Return empty string so the fallback initial-render kicks in
  }

  return url;
};

export default async function AboutPage() {
  let dbTeamMembers: any[] = [];
  try {
    dbTeamMembers = await prisma.teamMember.findMany({
      orderBy: { order: 'asc' }
    });
  } catch (error) {
    console.error('Failed to load team members:', error);
  }

  const teamMembers = dbTeamMembers.length > 0 ? dbTeamMembers : hardcodedTeam;
  const aboutRaw = await getGlobalContent('about');
  const about = mergeAboutContent(aboutRaw);

  const storyParagraphs = about.storyContent
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const storyImageSrc = parseImageUrl(about.storyImage) || '/images/about-team-latest.png';
  const stripOuterQuotes = (text: string) => text.trim().replace(/^["“]+|["”]+$/g, '');

  const valueIcons = [Lightbulb, ShieldCheck, Star, Users, Lock, Zap];
  const workforceIcons = [Users, Globe2, Languages];
  const whyChooseIcons = [ShieldCheck, CheckCircle, Building2, TrendingUp];
  const cultureStyles = [
    { Icon: BrainCircuit, gradient: 'from-indigo-900/40', iconColor: 'text-indigo-400' },
    { Icon: Users, gradient: 'from-cyan-900/40', iconColor: 'text-cyan-400' },
    { Icon: Heart, gradient: 'from-violet-900/40', iconColor: 'text-violet-400' },
  ];
  const trustStyles = [
    { Icon: Lock, bg: 'bg-indigo-500/20 text-indigo-400' },
    { Icon: TrendingUp, bg: 'bg-cyan-500/20 text-cyan-400' },
    { Icon: Globe2, bg: 'bg-violet-500/20 text-violet-400' },
    { Icon: HeadphonesIcon, bg: 'bg-indigo-500/20 text-indigo-400' },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-[#0A0A1B] text-slate-200">

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "About Loopernode",
            "description": "Learn about Loopernode, our mission, vision, and the global team dedicated to providing high-quality AI training data for intelligent systems.",
            "url": "https://loopernode.in/about",
            "mainEntity": {
              "@type": "Organization",
              "name": "Loopernode",
              "url": "https://loopernode.in",
              "logo": "https://loopernode.in/icon.png",
              "sameAs": [
                "https://www.linkedin.com/company/loopernode",
                "https://twitter.com/loopernode"
              ]
            }
          })
        }}
      />
      {/* SECTION 1: Hero */}
      <section className="pb-10 border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] -z-10 translate-x-1/3 -translate-y-1/3" />
        <Hero
          headline={about.heroHeadline}
          highlightedText={about.heroHighlightedText}
          description={about.heroDescription}
          primaryCTA={{ label: about.heroPrimaryCtaLabel, href: about.heroPrimaryCtaHref }}
          secondaryCTA={{ label: about.heroSecondaryCtaLabel, href: about.heroSecondaryCtaHref }}
        />
      </section>

      {/* SECTION 2: Company Story */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeUp>
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border border-white/10 bg-slate-800/50">
              {/* Team Image */}
              <div className="absolute inset-0 w-full h-full bg-slate-900">
                <Image
                  src={storyImageSrc}
                  alt="Loopernode Founding Team"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
            </div>
          </FadeUp>
          <FadeUp delay={0.2}>
            <SectionTitle
              title={about.storyTitle}
              highlightedWord={about.storyHighlightedWord}
              align="left"
            />
            <div className="mt-8 space-y-6 text-slate-300 text-lg leading-relaxed max-w-2xl">
              {storyParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* SECTION 3: Mission & Vision */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5 relative">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1/2 bg-cyan-500/5 blur-[150px] rounded-full pointer-events-none" />
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <StaggerItem>
            <div className="h-full p-10 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-indigo-500/40 transition-colors relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Target className="w-32 h-32 text-indigo-400" />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-8 border border-indigo-500/30">
                  <Target className="w-7 h-7 text-indigo-400" />
                </div>
                <h3 className="text-3xl font-bold text-white tracking-tight leading-tight mb-6">{about.missionTitle}</h3>
                <p className="text-xl text-slate-300 leading-relaxed font-light">
                  "{stripOuterQuotes(about.missionDescription)}"
                </p>
              </div>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="h-full p-10 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-cyan-500/40 transition-colors relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Eye className="w-32 h-32 text-cyan-400" />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-xl bg-cyan-500/20 flex items-center justify-center mb-8 border border-cyan-500/30">
                  <Eye className="w-7 h-7 text-cyan-400" />
                </div>
                <h3 className="text-3xl font-bold text-white tracking-tight leading-tight mb-6">{about.visionTitle}</h3>
                <p className="text-xl text-slate-300 leading-relaxed font-light">
                  "{stripOuterQuotes(about.visionDescription)}"
                </p>
              </div>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* SECTION 3.5: Core Expertise & Capabilities (SEO) */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5 bg-slate-900/20">
        <FadeUp>
          <SectionTitle
            title={about.expertiseTitle}
            highlightedWord={about.expertiseHighlightedWord}
            align="center"
          />
          <p className="text-center text-slate-400 max-w-3xl mx-auto mt-6 text-lg leading-relaxed">
            {about.expertiseIntro}
          </p>
        </FadeUp>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16 max-w-5xl mx-auto">
          {about.expertiseCards.map((card, idx) => (
            <StaggerItem key={idx}>
              <div className={`p-8 rounded-2xl bg-white/5 border border-white/10 ${idx % 2 === 0 ? 'hover:border-indigo-500/50' : 'hover:border-cyan-500/50'} transition-colors h-full`}>
                <h3 className="text-xl font-bold text-white mb-4">{card.title}</h3>
                <p className="text-slate-300 leading-relaxed">
                  {card.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <FadeUp delay={0.4}>
          <div className="mt-16 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 hover:text-white transition-all font-semibold"
            >
              Explore All AI Data Services
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </FadeUp>
      </section>

      {/* SECTION 4: Values */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5">
        <FadeUp>
          <SectionTitle
            title={about.valuesTitle}
            highlightedWord={about.valuesHighlightedWord}
            align="center"
          />
        </FadeUp>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
          {about.values.map((val, idx) => {
            const Icon = valueIcons[idx % valueIcons.length];
            return (
              <FeatureCard
                key={idx}
                icon={<Icon className="w-6 h-6 text-indigo-400" />}
                title={val.title}
                description={val.description}
              />
            );
          })}
        </StaggerContainer>
      </section>

      {/* SECTION 5: Leadership Team */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5 bg-slate-900/30">
        <FadeUp>
          <SectionTitle
            title={about.teamTitle}
            highlightedWord={about.teamHighlightedWord}
            align="center"
          />
          <p className="text-center text-slate-400 max-w-2xl mx-auto mt-4 text-lg">
            {about.teamDescription}
          </p>
        </FadeUp>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {teamMembers.slice(0, 6).map((member: any, idx: number) => (
            <StaggerItem key={idx}>
              <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all text-center group">
                <div className="w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 mx-auto rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 p-1 mb-6 md:mb-8 transition-all duration-300">
                  {parseImageUrl(member.image) ? (
                    <div className="w-full h-full rounded-full overflow-hidden relative">
                      <Image
                        src={parseImageUrl(member.image)}
                        alt={member.name}
                        fill
                        sizes="(max-width: 768px) 160px, 160px"
                        className="object-cover object-center"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-3xl md:text-4xl font-bold text-white group-hover:bg-transparent transition-colors">
                      {member.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                  )}
                </div>
                <div className="relative pt-2">
                  <h4 className="text-xl font-bold text-white tracking-tight leading-snug mb-1 px-8">{member.name}</h4>
                  <p className="text-indigo-400 font-medium text-sm mb-5">{member.role}</p>
                  <p className="text-slate-400 text-sm">{member.bio || 'Driving innovation and strategic growth at Loopernode with over a decade of industry experience.'}</p>
                  {/* LinkedIn Icon */}
                  <a
                    href={member.linkedinUrl ? (member.linkedinUrl.startsWith('http') ? member.linkedinUrl : `https://${member.linkedinUrl}`) : "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-0 right-0 z-10 flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2] hover:-translate-y-1 transition-all duration-300 shadow-sm"
                    aria-label={`LinkedIn profile of ${member.name}`}
                  >
                    <LinkedinIcon className="w-4 h-4 md:w-5 md:h-5" />
                  </a>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* SECTION 6: Global Team */}
      <section className="py-20 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-900/20" />
        <div className="container mx-auto px-4 relative z-10">
          <FadeUp>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight mb-6">{about.workforceTitle}</h2>
              <p className="text-xl text-slate-300 font-light">
                {about.workforceDescription}
              </p>
            </div>
          </FadeUp>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {about.workforceStats.map((stat, idx) => {
              const Icon = workforceIcons[idx % workforceIcons.length];
              return (
                <StaggerItem key={idx} className="text-center">
                  <Icon className="w-10 h-10 mx-auto text-cyan-400 mb-4" />
                  <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
                  <div className="text-slate-400 font-medium">{stat.label}</div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* SECTION 6.5: Why Clients Choose Us (SEO) */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5 bg-slate-900/10">
        <FadeUp>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight mb-6">{about.whyChooseTitle}</h2>
            <p className="text-xl text-slate-300 font-light">
              {about.whyChooseDescription}
            </p>
          </div>
        </FadeUp>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {about.whyChooseCards.map((card, idx) => {
            const Icon = whyChooseIcons[idx % whyChooseIcons.length];
            return (
              <StaggerItem key={idx}>
                <div className="p-6 bg-white/5 rounded-xl border border-white/10 h-full">
                  <Icon className="w-8 h-8 text-indigo-400 mb-4" />
                  <h4 className="text-lg font-bold text-white mb-2">{card.title}</h4>
                  <p className="text-sm text-slate-400">{card.description}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* SECTION 7: Timeline */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5">
        <FadeUp>
          <SectionTitle
            title={about.timelineTitle}
            highlightedWord={about.timelineHighlightedWord}
            align="center"
          />
        </FadeUp>
        <div className="mt-20">
          <Timeline events={about.milestones} />
        </div>
      </section>

      {/* SECTION 8: Corporate Culture */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5">
        <FadeUp>
          <SectionTitle
            title={about.cultureTitle}
            highlightedWord={about.cultureHighlightedWord}
            align="center"
          />
        </FadeUp>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          {about.cultureCards.map((card, idx) => {
            const { Icon, gradient, iconColor } = cultureStyles[idx % cultureStyles.length];
            return (
              <StaggerItem key={idx}>
                <div className={`p-8 rounded-3xl bg-gradient-to-br ${gradient} to-transparent border border-white/10 h-full`}>
                  <Icon className={`w-10 h-10 ${iconColor} mb-6`} />
                  <h3 className="text-xl font-bold text-white tracking-tight leading-tight mb-4">{card.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{card.description}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* SECTION 9: Why Clients Trust Us */}
      <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeUp>
            <SectionTitle
              title={about.trustTitle}
              highlightedWord={about.trustHighlightedWord}
              align="left"
            />
            <p className="text-lg text-slate-300 leading-relaxed max-w-2xl mt-6 mb-8">
              {about.trustDescription}
            </p>
            <Link href="/contact" className="inline-flex items-center text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
              Speak with a data expert <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </FadeUp>
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {about.trustItems.map((item, idx) => {
              const { Icon, bg } = trustStyles[idx % trustStyles.length];
              return (
                <StaggerItem key={idx}>
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${bg} shrink-0`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-2">{item.title}</h4>
                      <p className="text-sm text-slate-400">{item.description}</p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* SECTION 10: CTA */}
      <section className="py-20 md:py-28 container mx-auto px-4">
        <FadeIn>
          <CTABanner
            headline={about.ctaHeadline}
            description={about.ctaDescription}
            primaryCTA={{ label: about.ctaPrimaryLabel, href: about.ctaPrimaryHref }}
            secondaryCTA={{ label: about.ctaSecondaryLabel, href: about.ctaSecondaryHref }}
          />
        </FadeIn>
      </section>

    </main>
  );
}


