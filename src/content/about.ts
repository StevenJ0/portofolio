import { profile } from './profile';

// [DRAFT] Copy transcribed from the Figma About frames (81:90, 81:151), where it is labelled "DRAFT copy".
// It contains personal statements the owner has not approved yet. Review every string, then set status to 'published'.
export type AboutSection = { heading: string; paragraphs: readonly string[] };
export type AboutLink = { label: string; href: string };
export type AboutContent = {
  status: 'draft' | 'published';
  title: string;
  lead: string;
  location: string;
  sections: readonly AboutSection[];
  closing: { text: string; links: readonly AboutLink[] };
};

export const about: AboutContent = {
  status: 'draft',
  title: 'About me.',
  lead: 'I’m Steven. I’m curious about how systems work, how people use them, and what I can learn by building.',
  location: 'Based in Semarang, Indonesia.',
  sections: [
    { heading: 'Learning by building', paragraphs: [
      'I’m in my final year of Informatics at Diponegoro University. Backend systems and applied AI are where I spend much of my time, but I’m still exploring what kind of engineer I want to become.',
      'University life has also meant student teams, software competitions, and community work. I’ve helped organise events through INFO HMIF and coordinated a village team during KKN in Klewor.',
    ] },
    { heading: 'Start with a problem', paragraphs: [
      'I’m more interested in what a tool helps someone do than in adding another technology to a project. That is the question I’m asking as I learn about agentic AI: what real problem does it solve?',
      'I also like looking beneath a feature: how data moves, what can fail, and which trade-offs matter. Building and testing gives me a way to turn those questions into something concrete.',
    ] },
    { heading: 'Football, and the questions it opens', paragraphs: [
      'Football is another interest I want to explore through data. I’m curious about why a team struggles, what it might be missing, and which kinds of players could help it improve.',
      'I’m learning the fundamentals of data analysis alongside the tools. I want to understand what the numbers support, where they need more context, and how to explain the findings clearly.',
    ] },
    { heading: 'Still learning', paragraphs: [
      'Right now, I’m exploring agentic AI and data analytics alongside backend engineering. I’m especially interested in agents that can choose useful actions and help with practical problems.',
      'I’m still at the learning-and-experimenting stage. I’d like the projects here to show that process, including the questions that remain open.',
    ] },
  ],
  closing: {
    text: 'Have a football question, a project to compare notes on, or something interesting to build? I’d be glad to hear about it.',
    links: [
      { label: 'See what I’m building', href: '/projects' },
      { label: 'Say hello', href: `mailto:${profile.email}` },
    ],
  },
};
