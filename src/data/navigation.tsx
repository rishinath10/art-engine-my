export interface NavNode {
  id: string;
  index: string;
  label: string;
  shortLabel: string;
  path: string;
  previewText: string;
}

export const navNodes: NavNode[] = [
  {
    id: 'about',
    index: '01',
    label: 'About Us',
    shortLabel: 'About',
    path: '/about',
    previewText: 'A creative technology partner blending strategy, design and technology into meaningful digital experiences.',
  },
  {
    id: 'services',
    index: '02',
    label: 'Services',
    shortLabel: 'Services',
    path: '/services',
    previewText: 'Digital solutions designed to move businesses forward.',
  },
  {
    id: 'work',
    index: '03',
    label: 'Our Work',
    shortLabel: 'Work',
    path: '/work',
    previewText: 'Projects that turned ambitious ideas into measurable results.',
  },
  {
    id: 'insights',
    index: '04',
    label: 'Insights',
    shortLabel: 'Insights',
    path: '/insights',
    previewText: 'Perspectives on AI, digitalization and the future of digital experience.',
  },
  {
    id: 'contact',
    index: '05',
    label: 'Contact',
    shortLabel: 'Contact',
    path: '/contact',
    previewText: "Have a project in mind? We'd love to hear from you.",
  },
  {
    id: 'start-a-project',
    index: '06',
    label: 'Start a Project',
    shortLabel: 'Start',
    path: '/start-a-project',
    previewText: "Tell us what you're building — we'll help you build it right.",
  },
];
