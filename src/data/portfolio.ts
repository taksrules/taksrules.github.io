export type MissionCategory = 'ai' | 'systems' | 'web';

export interface Mission {
  id: string;
  code: string;
  title: string;
  classification: string;
  categories: MissionCategory[];
  featured?: boolean;
  summary: string;
  briefing: string;
  architecture: string[];
  tags: string[];
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
  secondaryLiveUrl?: string;
  secondaryLiveLabel?: string;
  sectorCoords: string;
}

export interface PipelineStage {
  index: string;
  title: string;
  engine: string;
  badge: string;
  progress: number;
  output: string;
  caption: string;
}

export interface StackSector {
  code: string;
  title: string;
  icon: string;
  items: string[];
}

export const PILOT = {
  name: 'Takura Mukaro',
  callsign: 'MARK-TM',
  role: 'AI & Full-Stack Software Engineer',
  affiliation: 'MSc Researcher · Stellenbosch University × IBM Research Africa',
  email: 'Takura.mukaro@outlook.com',
  github: 'https://github.com/taksrules',
  linkedin: 'https://www.linkedin.com/in/takura-mukaro-931a44210',
  voiceqlDemo: 'https://www.takuramukaro.site/'
} as const;

export const VOICEQL_STAGES: PipelineStage[] = [
  {
    index: '01',
    title: 'Speech → Text',
    engine: 'Whisper STT',
    badge: 'ACOUSTIC CAPTURE · WHISPER',
    progress: 0.25,
    output: '"Which three regions generated the highest revenue last quarter?"',
    caption:
      'Low-latency speech transcription captures natural spoken intent before schema-grounded query synthesis.'
  },
  {
    index: '02',
    title: 'Text → SQL',
    engine: 'GPT-4o',
    badge: 'SCHEMA-GROUNDED SQL · GPT-4O',
    progress: 0.5,
    output:
      "SELECT region, SUM(revenue) AS total_rev\nFROM quarterly_sales\nWHERE quarter = '2026-Q3'\nGROUP BY region\nORDER BY total_rev DESC\nLIMIT 3;",
    caption:
      'Translates natural language into verified, read-only relational SQL informed by live table schemas.'
  },
  {
    index: '03',
    title: 'SQL Execution',
    engine: 'Relational DB',
    badge: 'QUERY TELEMETRY · RESULT SET',
    progress: 0.75,
    output:
      '1. Western Cape   |  $1,420,800\n2. Gauteng        |  $1,185,400\n3. KwaZulu-Natal  |    $794,250',
    caption:
      'Executes against the relational engine and passes structured rows to the conversational verbalization layer.'
  },
  {
    index: '04',
    title: 'Spoken Answer',
    engine: 'Pipecat · ElevenLabs',
    badge: 'VOICE SYNTHESIS · PIPECAT + ELEVENLABS',
    progress: 1,
    output:
      '"Last quarter, Western Cape led with $1.42M in revenue, followed by Gauteng at $1.19M and KwaZulu-Natal at $794K."',
    caption:
      'Converts tabular SQL output into concise, natural spoken answers streamed back into the helmet audio loop.'
  }
];

export const MISSIONS: Mission[] = [
  {
    id: 'voiceql',
    code: 'MSN-01',
    title: 'VoiceQL — Conversational Voice-to-SQL',
    classification: 'Featured · MSc Research',
    categories: ['ai', 'systems'],
    featured: true,
    summary:
      'Cascaded voice-to-SQL research prototype built at Stellenbosch University (co-supervised with IBM Research Africa). Speak a question, execute SQL on live relational data, and hear a natural spoken answer.',
    briefing:
      'Reimplements the cascaded Voice-to-SQL architecture of Song & Wong (2022) and extends it with a dedicated conversational spoken-response generation layer. Designed for hands-free, low-latency analytical dialogue with structured databases.',
    architecture: [
      'Real-time voice orchestration pipeline powered by Pipecat',
      'Whisper speech recognition feeding schema-aware GPT-4o SQL synthesis',
      'Safe SQL execution + ElevenLabs neural voice response streaming'
    ],
    tags: ['Python', 'Pipecat', 'Whisper', 'GPT-4o', 'ElevenLabs', 'Text-to-SQL'],
    liveUrl: 'https://www.takuramukaro.site/',
    liveLabel: 'Live Demo',
    repoUrl: 'https://github.com/taksrules/VoiceQLCascaded',
    sectorCoords: '33.93°S 18.86°E'
  },
  {
    id: 'choto-api',
    code: 'MSN-02',
    title: 'Choto API',
    classification: 'Backend Architecture',
    categories: ['systems'],
    summary:
      'NestJS REST API managing asset rentals, QR-code verification, agent token & debt ledgers, and borehole water distribution with JWT authentication and RBAC.',
    briefing:
      'A modular NestJS backend built for real-world field operations — unifying asset lifecycle tracking, QR verification workflows, multi-role access control (Admin, Agent, User), and community borehole distribution accounting.',
    architecture: [
      'JWT authentication & strict Role-Based Access Control (Admin / Agent / User)',
      'QR-code asset verification, assignment, and rental history ledgers',
      'Agent approval pipeline with token issuance and balance/debt tracking'
    ],
    tags: ['TypeScript', 'NestJS', 'JWT & RBAC', 'QR Tracking', 'REST API'],
    repoUrl: 'https://github.com/taksrules/choto-api',
    sectorCoords: '17.82°S 31.05°E'
  },
  {
    id: 'we-next-africa',
    code: 'MSN-03',
    title: 'We Next Africa',
    classification: 'Platform · Chatbot',
    categories: ['web', 'ai'],
    summary:
      'Career mentorship platform connecting professionals with learners, paired with an interactive chatbot helping young people explore future career paths.',
    briefing:
      'Built to bridge opportunity gaps across Africa by pairing aspiring learners with experienced professionals while offering an approachable conversational career-discovery assistant.',
    architecture: [
      'Mentor-matching web portal connecting professionals and youth',
      'Interactive career-guidance chatbot for guided pathway exploration',
      'Accessible web interface tailored for low-friction discovery'
    ],
    tags: ['Web Platform', 'Conversational Bot', 'Career Tech'],
    sectorCoords: '19.01°S 29.15°E'
  },
  {
    id: 'collate-africa',
    code: 'MSN-04',
    title: 'Collate Africa',
    classification: 'Production Web',
    categories: ['web'],
    summary:
      'Corporate digital presence designed and shipped for Collate Africa with crisp visual hierarchy and responsive cross-device performance.',
    briefing:
      'End-to-end corporate web delivery translating Collate Africa’s brand identity and service offering into a fast, responsive production website.',
    architecture: [
      'Responsive multi-viewport layout engineered for mobile and desktop clarity',
      'Structured service storytelling and lead conversion pathways',
      'Production deployment and performance tuning'
    ],
    tags: ['Frontend', 'Responsive UI', 'Production Site'],
    liveUrl: 'https://collateafrica.com',
    liveLabel: 'Visit Site',
    sectorCoords: '26.20°S 28.04°E'
  },
  {
    id: 'pereko-group',
    code: 'MSN-05',
    title: 'Pereko Group',
    classification: 'Financial Services',
    categories: ['web'],
    summary:
      'Company website engineered for Pereko Group, a financial services firm in Zimbabwe, emphasizing trust, clarity, and fast page loads.',
    briefing:
      'Crafted an authoritative corporate web experience for a Zimbabwean financial services company, balancing crisp information architecture with clean responsive execution.',
    architecture: [
      'Trust-focused visual hierarchy tailored for financial services clients',
      'Lightweight semantic HTML/CSS/JS architecture for rapid loading',
      'Cross-browser responsive layouts and clear contact pathways'
    ],
    tags: ['Financial Services', 'HTML / CSS / JS', 'Web Design'],
    liveUrl: 'https://pereko.co.zw/',
    liveLabel: 'Visit Site',
    repoUrl: 'https://github.com/taksrules/Websites',
    sectorCoords: '17.83°S 31.03°E'
  },
  {
    id: 'cyclegan',
    code: 'MSN-06',
    title: 'CycleGAN in TensorFlow',
    classification: 'Deep Learning',
    categories: ['ai'],
    summary:
      'From-scratch TensorFlow implementation of unpaired image-to-image translation using cycle-consistent adversarial networks and identity loss.',
    briefing:
      'Implements dual generator and discriminator architectures with cycle-consistency loss so visual domains can translate without paired training examples.',
    architecture: [
      'Dual PatchGAN discriminators and ResNet-style generators in TensorFlow',
      'Cycle-consistency and identity loss optimization loops',
      'Reproducible Jupyter Notebook training and visual evaluation pipeline'
    ],
    tags: ['Python', 'TensorFlow', 'Computer Vision', 'GANs'],
    repoUrl: 'https://github.com/taksrules/cyclegan',
    sectorCoords: 'ML-NODE-06'
  },
  {
    id: 'ice-breaker',
    code: 'MSN-07',
    title: 'Ice Breaker — LangChain Pipeline',
    classification: 'LLM Agents',
    categories: ['ai'],
    summary:
      'Automated web-scraping and LangChain agent pipeline extracting public profile context to synthesize structured briefs and conversation starters.',
    briefing:
      'Demonstrates agentic information retrieval by combining automated web scraping tools with LangChain prompt chains and structured LLM output parsing.',
    architecture: [
      'Automated profile lookup and web data extraction',
      'LangChain prompt templates and structured output parsers',
      'Tailored summary and ice-breaker synthesis'
    ],
    tags: ['Python', 'LangChain', 'Web Scraping', 'LLMs'],
    repoUrl: 'https://github.com/taksrules/ice_breaker',
    sectorCoords: 'AI-NODE-07'
  },
  {
    id: 'spa-utilities',
    code: 'MSN-08',
    title: 'React Invoicer & Angular To-Do',
    classification: 'Web Apps',
    categories: ['web'],
    summary:
      'Deployed single-page applications showcasing multi-framework frontend craft — a React client invoicing tool and an Angular task manager on Firebase.',
    briefing:
      'Two focused, live single-page web applications built to demonstrate clean component architecture, state management, and fast static hosting across both React and Angular ecosystems.',
    architecture: [
      'React Invoicer: dynamic line-item calculation and invoice generation UI',
      'Angular To-Do: reactive component architecture and task state controls',
      'Zero-downtime deployment on Firebase Hosting'
    ],
    tags: ['React', 'Angular', 'TypeScript', 'Firebase'],
    liveUrl: 'https://invoicer1998.web.app/',
    liveLabel: 'Invoicer',
    secondaryLiveUrl: 'https://todo-b2e01.web.app/Todo/',
    secondaryLiveLabel: 'To-Do',
    sectorCoords: 'WEB-NODE-08'
  }
];

export const STACK_SECTORS: StackSector[] = [
  {
    code: 'SYS-01',
    title: 'AI, Voice & ML',
    icon: 'graphic_eq',
    items: ['Python', 'Pipecat', 'Whisper', 'GPT-4o / LLMs', 'ElevenLabs', 'LangChain', 'TensorFlow', 'Text-to-SQL']
  },
  {
    code: 'SYS-02',
    title: 'Backend & Data',
    icon: 'dns',
    items: ['TypeScript', 'NestJS', 'Node.js', 'Prisma', 'PostgreSQL', 'Flask', 'REST APIs', 'JWT / RBAC']
  },
  {
    code: 'SYS-03',
    title: 'Frontend & M3',
    icon: 'layers',
    items: ['Material Web 3', 'React', 'Next.js', 'Angular', 'Three.js', 'Tailwind CSS', 'TypeScript', 'Redux Toolkit']
  },
  {
    code: 'SYS-04',
    title: 'Infra & Flight Ops',
    icon: 'rocket_launch',
    items: ['Docker', 'Nginx', 'Turborepo', 'Vite', 'GitHub Actions', 'Jest', 'Firebase', 'Linux / Git']
  }
];
