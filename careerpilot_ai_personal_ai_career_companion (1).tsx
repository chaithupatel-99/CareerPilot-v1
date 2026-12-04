import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass,
  Map,
  Trophy,
  Bot,
  LayoutDashboard,
  UserCog,
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Plus,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Award,
  Zap,
  Target,
  BookOpen,
  Code2,
  Briefcase,
  GraduationCap,
  Send,
  Menu,
  X,
  Check,
  SlidersHorizontal,
  ExternalLink,
  AlertCircle,
  Layers,
  TrendingUp,
  Calendar,
  MapPin,
  BrainCircuit,
  Rocket,
  Download,
  RotateCcw,
  KeyRound
} from 'lucide-react';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type SkillStatus = 'Not Started' | 'In Progress' | 'Completed';

type EducationLevel =
  | 'Class 10 Completed'
  | 'Intermediate / Class 11-12'
  | 'Diploma Student'
  | 'B.Tech / Undergraduate';

interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  category: 'Skill' | 'Project' | 'Certification' | 'Competition';
  estimatedTime: string;
  status: SkillStatus;
  skillsGained: string[];
}

interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  subtitle: string;
  duration: string;
  tasks: RoadmapTask[];
}

interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  type: 'Hackathon' | 'Internship' | 'Scholarship' | 'Competition';
  eligibility: string;
  educationLevels: EducationLevel[];
  mode: 'Online' | 'Offline (India)' | 'Hybrid';
  deadline: string;
  stipendOrPrize: string;
  requiredSkills: string[];
  description: string;
  url: string;
  isVerifiedSample: boolean;
}

interface CareerMatch {
  id: string;
  title: string;
  matchPercentage: number;
  tagline: string;
  indianStreamOrDegree: string;
  entranceExams: string;
  avgStartingSalaryINR: string;
  growthOutlook: string;
  whyItFits: string;
  coreSkills: string[];
  starterRoadmap: RoadmapPhase[];
}

interface AgentActionSuggestion {
  id: string;
  label: string;
  type: 'ADD_SPRINT' | 'ADD_PROJECT' | 'SWITCH_VIEW';
  payload?: {
    phaseIndex?: number;
    tasks?: RoadmapTask[];
    targetView?: NavTab;
  };
  applied?: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  actions?: AgentActionSuggestion[];
}

interface NextBestMove {
  taskId?: string;
  title: string;
  reason: string;
  impactScore: string;
  actionLabel: string;
  targetView: NavTab;
}

interface StudentProfile {
  id: string;
  personaKey: 'rahul' | 'ananya' | 'custom';
  name: string;
  avatarInitials: string;
  educationLevel: EducationLevel;
  branchOrStream: string;
  cityState: string;
  careerGoal: string;
  interests: string[];
  favoriteSubjects: string[];
  currentSkills: string[];
  weeklyHours: number[]; // Mon-Sun study hours
  roadmap: RoadmapPhase[];
  bookmarkedOpportunityIds: string[];
  chatHistory: ChatMessage[];
  assessmentCompleted: boolean;
  recommendedCareers: CareerMatch[];
}

type NavTab =
  | 'dashboard'
  | 'discovery'
  | 'roadmap'
  | 'opportunities'
  | 'agent'
  | 'profile';

// ============================================================================
// CURATED INDIAN & GLOBAL OPPORTUNITIES DATA
// ============================================================================

const OPPORTUNITIES_DATA: Opportunity[] = [
  {
    id: 'opp-sih',
    title: 'Smart India Hackathon (SIH) – Software Edition',
    organizer: 'Ministry of Education Innovation Cell, Govt. of India',
    type: 'Hackathon',
    eligibility: 'B.Tech / Diploma / UG Students across India (Team of 6)',
    educationLevels: ['B.Tech / Undergraduate', 'Diploma Student'],
    mode: 'Hybrid',
    deadline: '2026-12-28',
    stipendOrPrize: '₹1,00,000 per problem statement',
    requiredSkills: ['Python', 'Web Development', 'Problem Solving', 'Git & GitHub', 'Machine Learning'],
    description:
      'India’s largest open innovation model where students solve real-world problem statements posed by central ministries and industries.',
    url: 'https://www.sih.gov.in',
    isVerifiedSample: true,
  },
  {
    id: 'opp-yuvika',
    title: 'ISRO YUVIKA – Young Scientist Programme',
    organizer: 'Indian Space Research Organisation (ISRO)',
    type: 'Competition',
    eligibility: 'Students who have completed Class 9 / Class 10 in India',
    educationLevels: ['Class 10 Completed', 'Intermediate / Class 11-12'],
    mode: 'Offline (India)',
    deadline: '2027-01-15',
    stipendOrPrize: 'Fully funded 2-week residential camp at ISRO centers',
    requiredSkills: ['Mathematics', 'Physics', 'Analytical Thinking', 'Curiosity'],
    description:
      'Imparts basic knowledge on Space Technology, Space Science, and Space Applications to young students to spark interest in STEM.',
    url: 'https://www.isro.gov.in',
    isVerifiedSample: true,
  },
  {
    id: 'opp-reliance',
    title: 'Reliance Foundation Undergraduate Scholarship',
    organizer: 'Reliance Foundation',
    type: 'Scholarship',
    eligibility: '1st Year UG students enrolled in any stream across India',
    educationLevels: ['B.Tech / Undergraduate'],
    mode: 'Online',
    deadline: '2027-01-10',
    stipendOrPrize: 'Up to ₹2,00,000 over degree duration + mentorship',
    requiredSkills: ['Aptitude', 'Academic Consistency', 'Leadership'],
    description:
      'Supports meritorious undergraduate students from all branches with financial grants, alumni network access, and career workshops.',
    url: 'https://www.scholarships.reliancefoundation.org',
    isVerifiedSample: true,
  },
  {
    id: 'opp-flipkart-grid',
    title: 'Flipkart GRiD – Software Development & AI Track',
    organizer: 'Flipkart India',
    type: 'Hackathon',
    eligibility: 'B.Tech / B.E. students across all engineering years',
    educationLevels: ['B.Tech / Undergraduate'],
    mode: 'Online',
    deadline: '2027-01-22',
    stipendOrPrize: '₹1,50,000 + Pre-Placement Interviews (PPIs)',
    requiredSkills: ['Data Structures', 'Python', 'Algorithms', 'Machine Learning'],
    description:
      'Flagship engineering campus challenge testing algorithmic thinking, system design, and applied AI problem-solving.',
    url: 'https://unstop.com',
    isVerifiedSample: true,
  },
  {
    id: 'opp-gsoc',
    title: 'Google Summer of Code (GSoC) – Contributor Prep',
    organizer: 'Google Open Source',
    type: 'Internship',
    eligibility: '18+ years, Students & Beginner Open Source Contributors',
    educationLevels: ['B.Tech / Undergraduate', 'Diploma Student'],
    mode: 'Online',
    deadline: '2027-02-18',
    stipendOrPrize: '$1,500 – $3,000 Stipend (approx. ₹1.25L – ₹2.5L)',
    requiredSkills: ['Git & GitHub', 'Python', 'JavaScript', 'Open Source'],
    description:
      'Global remote program pairing student developers with open-source organizations to write production code over 12 weeks.',
    url: 'https://summerofcode.withgoogle.com',
    isVerifiedSample: true,
  },
  {
    id: 'opp-uceed-prep',
    title: 'IIT Bombay Design & Innovation Challenge (Junior)',
    organizer: 'IDC School of Design, IIT Bombay',
    type: 'Competition',
    eligibility: 'Class 10, 11 & 12 Students interested in Product & UI/UX Design',
    educationLevels: ['Class 10 Completed', 'Intermediate / Class 11-12'],
    mode: 'Online',
    deadline: '2027-01-05',
    stipendOrPrize: 'Certificates + Portfolio Mentorship from IIT Design Faculty',
    requiredSkills: ['Visual Thinking', 'Creativity', 'Sketching', 'User Empathy'],
    description:
      'Introduces school students to human-centered design, sketching, and creative problem-solving ahead of UCEED/NID.',
    url: 'https://www.uceed.iitb.ac.in',
    isVerifiedSample: true,
  },
  {
    id: 'opp-iitm-ai',
    title: 'IIT Madras AI & Data Science Winter Bootcamp',
    organizer: 'IIT Madras BS Degree Outreach',
    type: 'Scholarship',
    eligibility: 'Class 10, 11, 12 & 1st Year College Students',
    educationLevels: ['Class 10 Completed', 'Intermediate / Class 11-12', 'B.Tech / Undergraduate'],
    mode: 'Online',
    deadline: '2026-12-20',
    stipendOrPrize: '100% Fee Waiver for Top 500 Scorers',
    requiredSkills: ['Mathematics', 'Python Basics', 'Logical Reasoning'],
    description:
      'Foundational bootcamp covering computational thinking, statistics, and introductory Python for aspiring AI & Data Science students.',
    url: 'https://study.iitm.ac.in',
    isVerifiedSample: true,
  },
];

// ============================================================================
// PRE-BUILT DEMO PERSONAS (RAHUL & ANANYA)
// ============================================================================

const RAHUL_PERSONA: StudentProfile = {
  id: 'student-rahul-01',
  personaKey: 'rahul',
  name: 'Rahul Sharma',
  avatarInitials: 'RS',
  educationLevel: 'B.Tech / Undergraduate',
  branchOrStream: 'B.Tech 1st Year – Computer Science (CSE)',
  cityState: 'Hyderabad, Telangana',
  careerGoal: 'AI / Machine Learning Engineer',
  interests: ['Artificial Intelligence', 'Building Apps', 'Hackathons', 'Math & Logic'],
  favoriteSubjects: ['Computer Programming', 'Mathematics', 'Physics'],
  currentSkills: ['Python Basics', 'Git & GitHub', 'C Programming', 'Problem Solving'],
  weeklyHours: [2.5, 3.0, 1.5, 4.0, 3.5, 5.0, 4.5],
  assessmentCompleted: true,
  recommendedCareers: [
    {
      id: 'career-ai-eng',
      title: 'AI / Machine Learning Engineer',
      matchPercentage: 96,
      tagline: 'Build intelligent models, LLM apps, and predictive systems.',
      indianStreamOrDegree: 'B.Tech CSE / AI & Data Science (4 Years)',
      entranceExams: 'JEE Main, EAMCET / KCET / MHT-CET, GATE (for M.Tech)',
      avgStartingSalaryINR: '₹8 LPA – ₹18 LPA (Product & AI Startups)',
      growthOutlook: '+42% YoY High Demand in India',
      whyItFits:
        'Combines your strong foundation in Mathematics and Python with your desire to build real-world intelligent software products.',
      coreSkills: ['Python', 'Linear Algebra & Calculus', 'NumPy & Pandas', 'PyTorch / Scikit-Learn', 'LLM APIs'],
      starterRoadmap: [],
    },
    {
      id: 'career-fullstack-ai',
      title: 'Full-Stack AI Product Engineer',
      matchPercentage: 89,
      tagline: 'Ship end-to-end web & mobile products powered by Generative AI.',
      indianStreamOrDegree: 'B.Tech CSE / IT',
      entranceExams: 'JEE Main, State CETs, BITSAT',
      avgStartingSalaryINR: '₹7 LPA – ₹15 LPA',
      growthOutlook: '+35% YoY Surge in SaaS Startups',
      whyItFits:
        'Ideal for participating in hackathons like Smart India Hackathon where building working interfaces around AI models wins.',
      coreSkills: ['React & TypeScript', 'Node.js / FastAPI', 'Prompt Engineering', 'Vector Databases'],
      starterRoadmap: [],
    },
    {
      id: 'career-data-scientist',
      title: 'Data Scientist & Decision Analyst',
      matchPercentage: 84,
      tagline: 'Turn massive datasets into strategic business intelligence.',
      indianStreamOrDegree: 'B.Tech CSE / IIT Madras BS in Data Science',
      entranceExams: 'JEE Main, IITM Qualifier',
      avgStartingSalaryINR: '₹6.5 LPA – ₹14 LPA',
      growthOutlook: '+28% Consistent Growth',
      whyItFits:
        'Leverages statistical modeling and Python scripting without heavy low-level systems engineering.',
      coreSkills: ['SQL', 'Statistics & Probability', 'Pandas', 'Data Visualization'],
      starterRoadmap: [],
    },
  ],
  roadmap: [
    {
      id: 'phase-1',
      phaseNumber: 1,
      title: 'Phase 1: Programming & Math Foundations',
      subtitle: 'Build rock-solid coding fluency and core engineering math',
      duration: 'Months 1–2 (1st Semester)',
      tasks: [
        {
          id: 't-py-basics',
          title: 'Master Python Syntax, Functions & OOP',
          description: 'Write clean modular Python scripts, list comprehensions, and classes.',
          category: 'Skill',
          estimatedTime: '2 Weeks',
          status: 'Completed',
          skillsGained: ['Python Basics', 'OOP'],
        },
        {
          id: 't-git',
          title: 'Set up Git, GitHub & Terminal Workflow',
          description: 'Learn branching, pull requests, and host your first 3 repositories.',
          category: 'Skill',
          estimatedTime: '4 Days',
          status: 'Completed',
          skillsGained: ['Git & GitHub'],
        },
        {
          id: 't-linalg',
          title: 'Linear Algebra & Probability for AI',
          description: 'Understand vectors, matrices, dot products, and Bayes theorem intuitively.',
          category: 'Skill',
          estimatedTime: '2 Weeks',
          status: 'In Progress',
          skillsGained: ['Linear Algebra', 'Probability'],
        },
      ],
    },
    {
      id: 'phase-2',
      phaseNumber: 2,
      title: 'Phase 2: Data Manipulation & Core ML',
      subtitle: 'Transition from general coding to data & machine learning libraries',
      duration: 'Months 3–4',
      tasks: [
        {
          id: 't-numpy-pandas',
          title: 'NumPy, Pandas & Matplotlib Mastery',
          description: 'Clean real Indian datasets (e.g., ISRO launches or IPL stats) and visualize trends.',
          category: 'Skill',
          estimatedTime: '2 Weeks',
          status: 'In Progress',
          skillsGained: ['NumPy', 'Pandas'],
        },
        {
          id: 't-scikit',
          title: 'Classical Machine Learning with Scikit-Learn',
          description: 'Implement Regression, Decision Trees, and K-Means clustering from scratch & library.',
          category: 'Skill',
          estimatedTime: '3 Weeks',
          status: 'Not Started',
          skillsGained: ['Scikit-Learn', 'Machine Learning'],
        },
      ],
    },
    {
      id: 'phase-3',
      phaseNumber: 3,
      title: 'Phase 3: Build & Showcase AI Projects',
      subtitle: 'Create proof-of-work projects that stand out on GitHub',
      duration: 'Months 5–6',
      tasks: [
        {
          id: 't-proj-1',
          title: 'Build: Campus Study Notes RAG Assistant',
          description: 'Create an AI tool that answers questions from B.Tech PDF lecture notes using Gemini API.',
          category: 'Project',
          estimatedTime: '2 Weeks',
          status: 'Not Started',
          skillsGained: ['LLM APIs', 'RAG', 'Python'],
        },
        {
          id: 't-proj-2',
          title: 'Build: Crop Disease Classifier (Computer Vision)',
          description: 'Train a lightweight CNN model to detect leaf diseases for Indian farmers.',
          category: 'Project',
          estimatedTime: '3 Weeks',
          status: 'Not Started',
          skillsGained: ['PyTorch', 'Computer Vision'],
        },
      ],
    },
    {
      id: 'phase-4',
      phaseNumber: 4,
      title: 'Phase 4: Hackathons & First Internship',
      subtitle: 'Compete nationally and convert skills into real experience',
      duration: 'Months 7–9 (2nd Year Prep)',
      tasks: [
        {
          id: 't-sih',
          title: 'Form a 6-Member Team for Smart India Hackathon',
          description: 'Pick an AI/ML ministry problem statement and build a working prototype.',
          category: 'Competition',
          estimatedTime: '4 Weeks',
          status: 'Not Started',
          skillsGained: ['Teamwork', 'Rapid Prototyping'],
        },
        {
          id: 't-intern',
          title: 'Apply to Research & AI Startup Internships',
          description: 'Reach out to IIIT/IIT labs and Bengaluru/Hyderabad AI startups with GitHub portfolio.',
          category: 'Certification',
          estimatedTime: 'Ongoing',
          status: 'Not Started',
          skillsGained: ['Interview Prep', 'Portfolio'],
        },
      ],
    },
  ],
  bookmarkedOpportunityIds: ['opp-sih', 'opp-flipkart-grid'],
  chatHistory: [
    {
      id: 'msg-welcome-rahul',
      sender: 'agent',
      text: "Welcome back, Rahul! You've already completed Python Basics and Git & GitHub—putting you ahead of 70% of 1st-year CSE students. Right now, finishing Linear Algebra & NumPy will unlock your first real AI project. Want me to generate a focused 7-day sprint plan?",
      timestamp: '10:30 AM',
      actions: [
        {
          id: 'act-rahul-sprint',
          label: '+ Add 7-Day NumPy & Math Sprint to Roadmap',
          type: 'ADD_SPRINT',
          payload: {
            phaseIndex: 1,
            tasks: [
              {
                id: 't-sprint-numpy',
                title: '7-Day Sprint: Matrix Ops & Pandas Mini-Analysis',
                description: '30 mins/day: Solve 15 NumPy vectorization drills + analyze Kaggle India dataset.',
                category: 'Skill',
                estimatedTime: '7 Days',
                status: 'In Progress',
                skillsGained: ['NumPy', 'Data Analysis'],
              },
            ],
          },
        },
      ],
    },
  ],
};

const ANANYA_PERSONA: StudentProfile = {
  id: 'student-ananya-02',
  personaKey: 'ananya',
  name: 'Ananya Verma',
  avatarInitials: 'AV',
  educationLevel: 'Class 10 Completed',
  branchOrStream: 'Undecided (Exploring MPC, BiPC & Design)',
  cityState: 'Pune, Maharashtra',
  careerGoal: 'Exploring Best Stream After Class 10',
  interests: ['Visual Design & Art', 'Science & Technology', 'Solving Puzzles'],
  favoriteSubjects: ['Mathematics', 'Science', 'Art & Craft'],
  currentSkills: ['Logical Reasoning', 'Creative Sketching', 'Basic HTML'],
  weeklyHours: [1.5, 2.0, 2.0, 1.0, 2.5, 3.0, 2.0],
  assessmentCompleted: false,
  recommendedCareers: [],
  roadmap: [
    {
      id: 'ananya-p1',
      phaseNumber: 1,
      title: 'Phase 1: Stream & Aptitude Discovery',
      subtitle: 'Make an informed, stress-free choice after Class 10 boards',
      duration: 'Weeks 1–2',
      tasks: [
        {
          id: 'a-task-1',
          title: 'Complete the 6-Step AI Career Discovery Wizard',
          description: 'Evaluate how your interest in Math + Creativity aligns with Engineering, Design, or Sciences.',
          category: 'Skill',
          estimatedTime: '15 Mins',
          status: 'In Progress',
          skillsGained: ['Self-Awareness', 'Stream Clarity'],
        },
        {
          id: 'a-task-2',
          title: 'Compare MPC vs. Any Stream + Design (UCEED/NID)',
          description: 'Understand entrance timelines and subject combinations for Class 11.',
          category: 'Certification',
          estimatedTime: '3 Days',
          status: 'Not Started',
          skillsGained: ['Career Planning'],
        },
      ],
    },
    {
      id: 'ananya-p2',
      phaseNumber: 2,
      title: 'Phase 2: Summer Skill Exploration (Pre-Class 11)',
      subtitle: 'Build foundational habits before junior college starts',
      duration: 'Weeks 3–6',
      tasks: [
        {
          id: 'a-task-3',
          title: 'Build Your First Interactive Web Page or Digital Portfolio',
          description: 'Combine HTML/CSS with clean visual layout principles.',
          category: 'Project',
          estimatedTime: '2 Weeks',
          status: 'Not Started',
          skillsGained: ['Web Design', 'HTML/CSS'],
        },
        {
          id: 'a-task-4',
          title: 'Apply for ISRO YUVIKA / IIT Design Junior Challenge',
          description: 'Gain national-level exposure early in Class 11.',
          category: 'Competition',
          estimatedTime: '1 Week',
          status: 'Not Started',
          skillsGained: ['National Exposure'],
        },
      ],
    },
  ],
  bookmarkedOpportunityIds: ['opp-uceed-prep', 'opp-yuvika'],
  chatHistory: [
    {
      id: 'msg-welcome-ananya',
      sender: 'agent',
      text: "Hi Ananya! Finishing Class 10 is a big milestone—and it's completely normal to feel torn between MPC (Engineering), BiPC, and Design. Since you enjoy both Mathematics and Art & Craft, you actually have rare crossover options like Product Design (B.Des at IIT Bombay) or AI + UI Engineering! Take the 6-step Career Discovery quiz so I can map out your ideal Class 11 stream.",
      timestamp: '10:35 AM',
      actions: [
        {
          id: 'act-ananya-quiz',
          label: 'Launch 6-Step Career Discovery Wizard →',
          type: 'SWITCH_VIEW',
          payload: { targetView: 'discovery' },
        },
      ],
    },
  ],
};

// ============================================================================
// INTELLIGENT AI SERVICE (GEMINI API + DETERMINISTIC FALLBACK ENGINE)
// ============================================================================

function generateFallbackCareers(answers: {
  educationLevel: EducationLevel;
  interests: string[];
  subjects: string[];
  workStyle: string;
  strengths: string[];
  ambition: string;
}): CareerMatch[] {
  const isDesignLeaning =
    answers.interests.some((i) => i.toLowerCase().includes('design') || i.toLowerCase().includes('art')) ||
    answers.workStyle.toLowerCase().includes('creative');

  const isBioLeaning =
    answers.subjects.some((s) => s.toLowerCase().includes('bio')) ||
    answers.interests.some((i) => i.toLowerCase().includes('health') || i.toLowerCase().includes('bio'));

  const isSchool =
    answers.educationLevel === 'Class 10 Completed' ||
    answers.educationLevel === 'Intermediate / Class 11-12';

  const matches: CareerMatch[] = [];

  if (isDesignLeaning) {
    matches.push({
      id: 'match-product-design',
      title: 'UI/UX & Digital Product Designer',
      matchPercentage: 95,
      tagline: 'Design intuitive apps, AI interfaces, and human-centered products.',
      indianStreamOrDegree: isSchool
        ? 'Class 11-12 (Any Stream, Math helpful) → B.Des at IIT Bombay / NID / IIITDM'
        : 'B.Des / B.Tech + UI/UX Portfolio Specialization',
      entranceExams: 'UCEED (IITs), NID DAT, NIFT',
      avgStartingSalaryINR: '₹7 LPA – ₹16 LPA',
      growthOutlook: '+38% High Demand in Tech & Consumer Apps',
      whyItFits: `Your blend of ${answers.subjects.slice(0, 2).join(' & ') || 'analytical'} thinking with creative visual problem-solving makes Product Design a natural superpower.`,
      coreSkills: ['Figma & Prototyping', 'User Research', 'Design Systems', 'Frontend Basics'],
      starterRoadmap: [
        {
          id: 'des-p1',
          phaseNumber: 1,
          title: 'Phase 1: Visual Thinking & Design Fundamentals',
          subtitle: 'Master typography, color theory, and sketching',
          duration: 'Months 1–2',
          tasks: [
            {
              id: 'des-t1',
              title: 'Master Figma Interface & Auto-Layout',
              description: 'Recreate 3 popular Indian app screens (e.g., UPI payment flow) in Figma.',
              category: 'Skill',
              estimatedTime: '2 Weeks',
              status: 'In Progress',
              skillsGained: ['Figma', 'UI Design'],
            },
            {
              id: 'des-t2',
              title: 'Solve Past 3 Years UCEED Aptitude Papers',
              description: 'Sharpen spatial visualization and observation skills.',
              category: 'Skill',
              estimatedTime: '3 Weeks',
              status: 'Not Started',
              skillsGained: ['Spatial Logic', 'Design Aptitude'],
            },
          ],
        },
        {
          id: 'des-p2',
          phaseNumber: 2,
          title: 'Phase 2: UX Case Studies & Prototyping',
          subtitle: 'Build a standout design portfolio',
          duration: 'Months 3–4',
          tasks: [
            {
              id: 'des-t3',
              title: 'Project: Redesign IRCTC / Student Bus Pass App UX',
              description: 'Conduct 5 user interviews and publish a complete Behance/Notion case study.',
              category: 'Project',
              estimatedTime: '3 Weeks',
              status: 'Not Started',
              skillsGained: ['UX Research', 'Case Study'],
            },
          ],
        },
      ],
    });
  }

  if (isBioLeaning) {
    matches.push({
      id: 'match-biotech-ai',
      title: 'Computational Biologist / Biotech Innovator',
      matchPercentage: 93,
      tagline: 'Combine Biology with Data Science to accelerate healthcare & genomics.',
      indianStreamOrDegree: isSchool
        ? 'Class 11-12 (BiPC or PCMB) → B.Tech Biotechnology / Bioinformatics (IIT Madras, VIT)'
        : 'B.Tech Biotechnology / Bioinformatics',
      entranceExams: 'NEET, JEE Main, VITEEE, IAT (IISER)',
      avgStartingSalaryINR: '₹6 LPA – ₹14 LPA',
      growthOutlook: '+31% Emerging Frontier in India',
      whyItFits: `Aligns your fascination with Biology and ${answers.ambition || 'real-world impact'} without limiting you solely to traditional clinical paths.`,
      coreSkills: ['Molecular Biology', 'Python for Bioinformatics', 'Data Analysis', 'Lab Protocols'],
      starterRoadmap: [
        {
          id: 'bio-p1',
          phaseNumber: 1,
          title: 'Phase 1: Core Sciences & Computational Basics',
          subtitle: 'Bridge life sciences with modern data tools',
          duration: 'Months 1–2',
          tasks: [
            {
              id: 'bio-t1',
              title: 'Learn Python Basics for Biological Data',
              description: 'Parse DNA/protein FASTA sequences using simple Python scripts.',
              category: 'Skill',
              estimatedTime: '2 Weeks',
              status: 'In Progress',
              skillsGained: ['Python', 'Bioinformatics'],
            },
          ],
        },
      ],
    });
  }

  // Always include strong Tech/AI & Full-Stack options tailored to their profile
  matches.push({
    id: 'match-ai-engineer',
    title: 'AI & Machine Learning Engineer',
    matchPercentage: isDesignLeaning || isBioLeaning ? 88 : 96,
    tagline: 'Architect intelligent systems, Generative AI agents, and data-driven products.',
    indianStreamOrDegree: isSchool
      ? 'Class 11-12 (MPC / PCM) → B.Tech CSE / Artificial Intelligence'
      : 'B.Tech CSE / AI & DS / Diploma to B.Tech Lateral',
    entranceExams: 'JEE Main, State CETs (EAMCET/MHT-CET/KCET), BITSAT',
    avgStartingSalaryINR: '₹8 LPA – ₹18 LPA',
    growthOutlook: '+42% Fastest Growing Tech Role',
    whyItFits: `Matches your analytical strengths (${answers.strengths.slice(0, 2).join(', ') || 'Logical Problem Solving'}) and ambition to ${answers.ambition || 'build high-impact technology'}.`,
    coreSkills: ['Python', 'Mathematics & Statistics', 'Machine Learning', 'LLM Integration'],
    starterRoadmap: [
      {
        id: 'ai-p1',
        phaseNumber: 1,
        title: 'Phase 1: Coding & Quantitative Foundations',
        subtitle: 'Establish strong Python & math fundamentals',
        duration: 'Months 1–2',
        tasks: [
          {
            id: 'ai-t1',
            title: 'Master Python Programming & Problem Solving',
            description: 'Complete 30 foundational coding problems and build a CLI tool.',
            category: 'Skill',
            estimatedTime: '3 Weeks',
            status: 'In Progress',
            skillsGained: ['Python', 'Problem Solving'],
          },
          {
            id: 'ai-t2',
            title: 'Git & GitHub Developer Profile Setup',
            description: 'Learn version control and push weekly learning logs.',
            category: 'Skill',
            estimatedTime: '1 Week',
            status: 'Not Started',
            skillsGained: ['Git & GitHub'],
          },
        ],
      },
      {
        id: 'ai-p2',
        phaseNumber: 2,
        title: 'Phase 2: Applied AI & Hackathon Readiness',
        subtitle: 'Build real AI projects and enter student competitions',
        duration: 'Months 3–4',
        tasks: [
          {
            id: 'ai-t3',
            title: 'Build an AI Study Companion Web App',
            description: 'Use Gemini API to summarize NCERT/Engineering notes into flashcards.',
            category: 'Project',
            estimatedTime: '2 Weeks',
            status: 'Not Started',
            skillsGained: ['Gemini API', 'Web Apps'],
          },
        ],
      },
    ],
  });

  if (matches.length < 3) {
    matches.push({
      id: 'match-fullstack-dev',
      title: 'Full-Stack Software Engineer',
      matchPercentage: 90,
      tagline: 'Build scalable web & mobile platforms used by millions.',
      indianStreamOrDegree: isSchool
        ? 'Class 11-12 (MPC) → B.Tech CSE / IT or BCA + MCA'
        : 'B.Tech CSE / IT / Diploma Computer Engineering',
      entranceExams: 'JEE Main, State CETs, NIMCET',
      avgStartingSalaryINR: '₹6.5 LPA – ₹15 LPA',
      growthOutlook: '+30% Strong Core Demand',
      whyItFits: 'Provides immediate hands-on gratification by turning ideas into live websites and apps.',
      coreSkills: ['JavaScript / TypeScript', 'React', 'Node.js & Databases', 'DSA'],
      starterRoadmap: [
        {
          id: 'fs-p1',
          phaseNumber: 1,
          title: 'Phase 1: Modern Web Foundations',
          subtitle: 'HTML, CSS, JavaScript & Git',
          duration: 'Months 1–2',
          tasks: [
            {
              id: 'fs-t1',
              title: 'Build a Responsive Portfolio Website',
              description: 'Deploy your personal site using Tailwind CSS and GitHub Pages.',
              category: 'Project',
              estimatedTime: '2 Weeks',
              status: 'In Progress',
              skillsGained: ['HTML/CSS', 'JavaScript'],
            },
          ],
        },
      ],
    });
  }

  return matches.slice(0, 3);
}

function computeNextBestMove(profile: StudentProfile): NextBestMove {
  // 1. If Class 10 / undecided and assessment not completed
  if (!profile.assessmentCompleted && profile.educationLevel === 'Class 10 Completed') {
    return {
      title: 'Complete Your 6-Step AI Career Discovery Assessment',
      reason:
        'You have completed Class 10 and are choosing between streams (MPC, BiPC, Design). Discovering your top 3 fit careers now will prevent stream regret in Class 11.',
      impactScore: '+35% Career Clarity',
      actionLabel: 'Start Discovery Quiz',
      targetView: 'discovery',
    };
  }

  // 2. Find first 'In Progress' task in roadmap
  for (const phase of profile.roadmap) {
    const inProgress = phase.tasks.find((t) => t.status === 'In Progress');
    if (inProgress) {
      return {
        taskId: inProgress.id,
        title: `Finish: ${inProgress.title}`,
        reason: `You already started this in ${phase.title}. Completing it unlocks "${inProgress.skillsGained.join(', ')}" and boosts your eligibility for upcoming hackathons.`,
        impactScore: '+12% Readiness',
        actionLabel: 'Mark Complete in Roadmap',
        targetView: 'roadmap',
      };
    }
  }

  // 3. Find first 'Not Started' task in roadmap
  for (const phase of profile.roadmap) {
    const notStarted = phase.tasks.find((t) => t.status === 'Not Started');
    if (notStarted) {
      return {
        taskId: notStarted.id,
        title: `Start Next Milestone: ${notStarted.title}`,
        reason: `All prior tasks are on track! Starting this ${notStarted.category.toLowerCase()} moves you closer to your goal of becoming a ${profile.careerGoal}.`,
        impactScore: '+10% Readiness',
        actionLabel: 'Open in Roadmap',
        targetView: 'roadmap',
      };
    }
  }

  // 4. All tasks complete -> suggest opportunities
  return {
    title: 'Apply to a Matched National Hackathon or Internship',
    reason:
      'You have completed your current roadmap milestones! Put your skills to the test in Smart India Hackathon or Flipkart GRiD.',
    impactScore: 'Real-World Proof of Work',
    actionLabel: 'Explore Opportunities',
    targetView: 'opportunities',
  };
}

async function callGeminiWithFallback(
  userMessage: string,
  profile: StudentProfile,
  customApiKey?: string
): Promise<{ text: string; actions?: AgentActionSuggestion[] }> {
  const apiKey = customApiKey?.trim() || '';

  const completedTasks = profile.roadmap
    .flatMap((p) => p.tasks)
    .filter((t) => t.status === 'Completed')
    .map((t) => t.title);

  const inProgressTasks = profile.roadmap
    .flatMap((p) => p.tasks)
    .filter((t) => t.status === 'In Progress')
    .map((t) => t.title);

  // Try live Gemini API if key is available
  if (apiKey) {
    try {
      const systemInstruction = `You are CareerPilot AI, an empathetic, deeply practical Personal AI Career Companion for Indian students.
Student Context:
- Name: ${profile.name}
- Education: ${profile.educationLevel} (${profile.branchOrStream})
- Location: ${profile.cityState}
- Career Goal: ${profile.careerGoal}
- Current Skills: ${profile.currentSkills.join(', ')}
- Completed Roadmap Tasks: ${completedTasks.join(', ') || 'None yet'}
- In-Progress Tasks: ${inProgressTasks.join(', ') || 'None'}

Give concise, actionable, step-by-step guidance tailored to the Indian education ecosystem (JEE/CET, SIH, CGPA balance, GitHub projects, internships). Avoid generic motivational fluff. Keep response under 160 words.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: userMessage }] }],
            systemInstruction: { parts: [{ text: systemInstruction }] },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) {
          return {
            text: aiText,
            actions: inferActionSuggestions(userMessage, profile),
          };
        }
      }
    } catch {
      // Gracefully fall through to deterministic context-aware engine
    }
  }

  // Deterministic Context-Aware Intelligent Fallback Engine
  await new Promise((r) => setTimeout(r, 650)); // Natural agent thinking pause
  const q = userMessage.toLowerCase();

  if (q.includes('week') || q.includes('plan') || q.includes('sprint') || q.includes('study')) {
    return {
      text: `Here is your personalized 7-Day Action Sprint for **${profile.careerGoal}** (${profile.educationLevel}):\n\n• **Days 1–2 (Core Concept):** Dedicate 60 mins/day to ${inProgressTasks[0] || 'foundational Python & problem-solving'}.\n• **Days 3–4 (Hands-On Drill):** Build a mini-script or solve 10 structured exercises without looking at solutions.\n• **Days 5–6 (Mini-Artifact):** Push your code to a clean GitHub repository with a clear README.\n• **Day 7 (Review):** Test yourself and update your CareerPilot Roadmap.\n\nWant me to add this 7-day sprint directly to your active roadmap?`,
      actions: [
        {
          id: `sprint-${Date.now()}`,
          label: '+ Add 7-Day Action Sprint to My Roadmap',
          type: 'ADD_SPRINT',
          payload: {
            phaseIndex: 0,
            tasks: [
              {
                id: `t-sprint-${Date.now()}`,
                title: `7-Day Focused Sprint: ${profile.careerGoal} Foundations`,
                description: 'Complete 5 daily practice sessions + push 1 mini-repo to GitHub.',
                category: 'Skill',
                estimatedTime: '7 Days',
                status: 'In Progress',
                skillsGained: ['Consistency', 'Applied Practice'],
              },
            ],
          },
        },
      ],
    };
  }

  if (q.includes('project') || q.includes('build') || q.includes('github')) {
    return {
      text: `Based on your current skills (${profile.currentSkills.slice(0, 3).join(', ')}), avoid generic to-do apps. Build a **portfolio-grade Indian context project**:\n\n1. **Smart Exam & Syllabus Q&A Bot:** Upload NCERT or B.Tech PDFs and generate instant viva questions.\n2. **Local Mandi / Weather Price Predictor:** Use open Indian government datasets to forecast crop or commodity trends.\n\nAdding a real project boosts internship shortlisting by 3x. Shall I add this project milestone to your roadmap?`,
      actions: [
        {
          id: `proj-${Date.now()}`,
          label: '+ Add Portfolio Project to Roadmap',
          type: 'ADD_PROJECT',
          payload: {
            phaseIndex: Math.min(2, profile.roadmap.length - 1),
            tasks: [
              {
                id: `t-proj-${Date.now()}`,
                title: 'Build & Deploy: Smart Syllabus Q&A Assistant',
                description: 'Build a working prototype with clean GitHub README and live demo link.',
                category: 'Project',
                estimatedTime: '2 Weeks',
                status: 'Not Started',
                skillsGained: ['Project Architecture', 'GitHub Portfolio'],
              },
            ],
          },
        },
      ],
    };
  }

  if (q.includes('hackathon') || q.includes('internship') || q.includes('opportunit')) {
    return {
      text: `For a **${profile.educationLevel}** student aiming for **${profile.careerGoal}**, your highest-leverage opportunities right now are:\n\n• **Smart India Hackathon (SIH):** Great even in 1st/2nd year if you team up with seniors.\n• **IIT Madras AI & Data Science Bootcamp:** Strong foundational credential.\n• **Open Source / GSoC Prep:** Start by fixing beginner issues using your ${profile.currentSkills.includes('Git & GitHub') ? 'existing Git & GitHub skills' : 'version control skills'}.\n\nCheck the Opportunities Hub where I've ranked them by your skill match!`,
      actions: [
        {
          id: `opp-nav-${Date.now()}`,
          label: 'View Matched Opportunities →',
          type: 'SWITCH_VIEW',
          payload: { targetView: 'opportunities' },
        },
      ],
    };
  }

  return {
    text: `Looking at your live profile, **${profile.name}**, you're currently in **${profile.educationLevel}** targeting **${profile.careerGoal}**.\n\n**Your Immediate Gap Analysis:**\n• **Strengths:** ${profile.currentSkills.join(', ') || 'Strong curiosity & willingness to start early'}.\n• **Next Priority:** ${inProgressTasks[0] || 'Complete your foundational milestone in Phase 1'} before jumping into advanced frameworks.\n\nAsk me to generate a **7-day study plan**, suggest a **resume-worthy project**, or find **matching hackathons**!`,
    actions: inferActionSuggestions(userMessage, profile),
  };
}

function inferActionSuggestions(query: string, profile: StudentProfile): AgentActionSuggestion[] {
  const q = query.toLowerCase();
  if (q.includes('project')) {
    return [
      {
        id: `act-proj-${Date.now()}`,
        label: '+ Add Recommended Project to Roadmap',
        type: 'ADD_PROJECT',
        payload: {
          phaseIndex: Math.min(2, profile.roadmap.length - 1),
          tasks: [
            {
              id: `t-ai-proj-${Date.now()}`,
              title: `Capstone Mini-Project for ${profile.careerGoal}`,
              description: 'Agent-recommended hands-on project with GitHub documentation.',
              category: 'Project',
              estimatedTime: '2 Weeks',
              status: 'Not Started',
              skillsGained: ['Applied Building', 'GitHub'],
            },
          ],
        },
      },
    ];
  }
  return [
    {
      id: `act-sprint-${Date.now()}`,
      label: '+ Add 7-Day Study Sprint to Roadmap',
      type: 'ADD_SPRINT',
      payload: {
        phaseIndex: 0,
        tasks: [
          {
            id: `t-ai-sprint-${Date.now()}`,
            title: `Weekly Focus Sprint: ${profile.careerGoal}`,
            description: 'Daily 60-minute structured practice block generated by CareerPilot Agent.',
            category: 'Skill',
            estimatedTime: '7 Days',
            status: 'In Progress',
            skillsGained: ['Deep Work'],
          },
        ],
      },
    },
  ];
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent State Initialization
  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem('careerpilot_profile_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return RAHUL_PERSONA;
  });

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('careerpilot_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('careerpilot_profile_v1', JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Switch between Demo Personas (Rahul vs Ananya)
  const handleSwitchPersona = (persona: 'rahul' | 'ananya') => {
    const target = persona === 'rahul' ? RAHUL_PERSONA : ANANYA_PERSONA;
    setProfile(JSON.parse(JSON.stringify(target)));
    setActiveTab('dashboard');
    showToast(`Switched to Demo Persona: ${target.name} (${target.educationLevel})`);
  };

  // Calculate Dynamic Readiness Score from Roadmap & Skills
  const readinessScore = useMemo(() => {
    const allTasks = profile.roadmap.flatMap((p) => p.tasks);
    if (allTasks.length === 0) return 25;
    const completed = allTasks.filter((t) => t.status === 'Completed').length;
    const inProgress = allTasks.filter((t) => t.status === 'In Progress').length;
    const raw = ((completed * 1.0 + inProgress * 0.45) / allTasks.length) * 85 + (profile.assessmentCompleted ? 15 : 5);
    return Math.min(100, Math.max(12, Math.round(raw)));
  }, [profile.roadmap, profile.assessmentCompleted]);

  // Dynamic "Your Next Best Move"
  const nextBestMove = useMemo(() => computeNextBestMove(profile), [profile]);

  // Toggle Task Status in Roadmap
  const handleCycleTaskStatus = (phaseId: string, taskId: string, explicitStatus?: SkillStatus) => {
    setProfile((prev) => {
      const newlyCompletedSkills: string[] = [];
      const updatedRoadmap = prev.roadmap.map((phase) => {
        if (phase.id !== phaseId) return phase;
        return {
          ...phase,
          tasks: phase.tasks.map((task) => {
            if (task.id !== taskId) return task;
            const nextStatus: SkillStatus =
              explicitStatus ||
              (task.status === 'Not Started'
                ? 'In Progress'
                : task.status === 'In Progress'
                ? 'Completed'
                : 'Not Started');
            if (nextStatus === 'Completed') {
              newlyCompletedSkills.push(...task.skillsGained);
            }
            return { ...task, status: nextStatus };
          }),
        };
      });

      const mergedSkills = Array.from(new Set([...prev.currentSkills, ...newlyCompletedSkills]));
      return {
        ...prev,
        currentSkills: mergedSkills,
        roadmap: updatedRoadmap,
      };
    });
    showToast('Roadmap updated! Readiness Score & Next Best Move recalculated.');
  };

  // Add Task to Roadmap
  const handleAddRoadmapTask = (phaseIndex: number, newTask: RoadmapTask) => {
    setProfile((prev) => {
      const targetIdx = Math.min(Math.max(0, phaseIndex), prev.roadmap.length - 1);
      const updatedRoadmap = prev.roadmap.map((phase, idx) =>
        idx === targetIdx ? { ...phase, tasks: [...phase.tasks, newTask] } : phase
      );
      return { ...prev, roadmap: updatedRoadmap };
    });
    showToast(`Added "${newTask.title}" to your Roadmap!`);
  };

  // Adopt a Career from Discovery Wizard
  const handleAdoptCareer = (career: CareerMatch) => {
    setProfile((prev) => ({
      ...prev,
      careerGoal: career.title,
      assessmentCompleted: true,
      roadmap: career.starterRoadmap.length > 0 ? career.starterRoadmap : prev.roadmap,
      chatHistory: [
        ...prev.chatHistory,
        {
          id: `msg-adopt-${Date.now()}`,
          sender: 'agent',
          text: `Awesome choice, ${prev.name}! I've updated your primary career goal to **${career.title}** (${career.indianStreamOrDegree}) and tailored your roadmap milestones. Let's tackle Phase 1!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
    setActiveTab('roadmap');
    showToast(`Adopted Goal: ${career.title}! Roadmap generated.`);
  };

  // Toggle Opportunity Bookmark
  const handleToggleBookmark = (oppId: string) => {
    setProfile((prev) => {
      const exists = prev.bookmarkedOpportunityIds.includes(oppId);
      const next = exists
        ? prev.bookmarkedOpportunityIds.filter((id) => id !== oppId)
        : [...prev.bookmarkedOpportunityIds, oppId];
      return { ...prev, bookmarkedOpportunityIds: next };
    });
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Command Center', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'discovery',
      label: 'Career Discovery',
      icon: <Compass className="w-4 h-4" />,
      badge: !profile.assessmentCompleted ? 'Start' : undefined,
    },
    { id: 'roadmap', label: 'My Roadmap', icon: <Map className="w-4 h-4" /> },
    {
      id: 'opportunities',
      label: 'Opportunities Hub',
      icon: <Trophy className="w-4 h-4" />,
      badge: `${OPPORTUNITIES_DATA.length}`,
    },
    { id: 'agent', label: 'AI Career Agent', icon: <Bot className="w-4 h-4" />, badge: 'AI' },
    { id: 'profile', label: 'Profile & Settings', icon: <UserCog className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900/95 border border-indigo-500/50 text-indigo-100 px-4 py-3 rounded-xl shadow-2xl shadow-indigo-950/60 backdrop-blur-md animate-fade-in">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#0E1424] border-b border-slate-800/80 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold tracking-tight text-white">
            CareerPilot <span className="text-indigo-400">AI</span>
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg bg-slate-800/70 text-slate-300 hover:text-white"
          aria-label="Toggle Menu"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-68 bg-[#0E1424]/95 backdrop-blur-xl border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-200 ease-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="p-5 border-b border-slate-800/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
                  CareerPilot <span className="text-indigo-400">AI</span>
                </div>
                <p className="text-[11px] text-slate-400">Personal Career OS • India</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Student Mini Card */}
          <div className="p-4">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/90">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-sm text-white shrink-0">
                  {profile.avatarInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{profile.name}</p>
                  <p className="text-xs text-slate-400 truncate">{profile.educationLevel}</p>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Readiness</span>
                <span className="font-semibold text-indigo-400">{readinessScore}% Ready</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${readinessScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600/20 to-purple-600/15 text-white border border-indigo-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className={isActive ? 'text-indigo-400' : 'text-slate-400'}>{item.icon}</span>
                    {item.label}
                  </span>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom AI Status Footer */}
        <div className="p-4 border-t border-slate-800/70">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-950/60 to-purple-950/40 border border-indigo-500/20">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {customApiKey ? 'Gemini 2.5 Flash Live' : 'Smart Agent Engine Active'}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Connected across Discovery, Roadmap & Opportunities.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar with Built-In Live Demo Persona Switcher */}
        <header className="sticky top-0 z-20 bg-[#0B0F19]/85 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400">
            <Target className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Active Goal:</span>
            <span className="font-semibold text-white bg-slate-800/80 border border-slate-700/80 px-2.5 py-0.5 rounded-lg">
              {profile.careerGoal}
            </span>
          </div>

          {/* Demo Persona Switcher */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
            <span className="text-[11px] font-medium text-slate-400 px-2 hidden sm:inline">
              Demo Mode:
            </span>
            <button
              onClick={() => handleSwitchPersona('rahul')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                profile.personaKey === 'rahul'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Rahul (B.Tech 1st Yr)
            </button>
            <button
              onClick={() => handleSwitchPersona('ananya')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                profile.personaKey === 'ananya'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Ananya (Class 10)
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <CommandCenterView
              profile={profile}
              readinessScore={readinessScore}
              nextBestMove={nextBestMove}
              onCycleTaskStatus={handleCycleTaskStatus}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'discovery' && (
            <CareerDiscoveryView
              profile={profile}
              onSaveRecommendations={(careers) =>
                setProfile((prev) => ({
                  ...prev,
                  assessmentCompleted: true,
                  recommendedCareers: careers,
                }))
              }
              onAdoptCareer={handleAdoptCareer}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapView
              profile={profile}
              readinessScore={readinessScore}
              onCycleTaskStatus={handleCycleTaskStatus}
              onAddTask={handleAddRoadmapTask}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'opportunities' && (
            <OpportunitiesHubView
              profile={profile}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {activeTab === 'agent' && (
            <AIAgentView
              profile={profile}
              customApiKey={customApiKey}
              onSendMessage={async (text) => {
                const userMsg: ChatMessage = {
                  id: `u-${Date.now()}`,
                  sender: 'user',
                  text,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                };
                setProfile((prev) => ({
                  ...prev,
                  chatHistory: [...prev.chatHistory, userMsg],
                }));

                const reply = await callGeminiWithFallback(text, profile, customApiKey);
                const agentMsg: ChatMessage = {
                  id: `a-${Date.now()}`,
                  sender: 'agent',
                  text: reply.text,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  actions: reply.actions,
                };
                setProfile((prev) => ({
                  ...prev,
                  chatHistory: [...prev.chatHistory, agentMsg],
                }));
              }}
              onApplyAgentAction={(msgId, action) => {
                if (action.type === 'SWITCH_VIEW' && action.payload?.targetView) {
                  setActiveTab(action.payload.targetView);
                  return;
                }
                if (action.payload?.tasks && action.payload.tasks.length > 0) {
                  action.payload.tasks.forEach((t) =>
                    handleAddRoadmapTask(action.payload?.phaseIndex ?? 0, t)
                  );
                }
                setProfile((prev) => ({
                  ...prev,
                  chatHistory: prev.chatHistory.map((m) =>
                    m.id === msgId
                      ? {
                          ...m,
                          actions: m.actions?.map((a) =>
                            a.id === action.id ? { ...a, applied: true } : a
                          ),
                        }
                      : m
                  ),
                }));
              }}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileSettingsView
              profile={profile}
              customApiKey={customApiKey}
              onSaveApiKey={(key) => {
                setCustomApiKey(key);
                try {
                  localStorage.setItem('careerpilot_gemini_key', key);
                } catch {
                  // ignore
                }
                showToast('Gemini API key preference saved locally.');
              }}
              onUpdateProfile={(updates) => {
                setProfile((prev) => ({ ...prev, ...updates, personaKey: 'custom' }));
                showToast('Student profile updated!');
              }}
              onResetDemo={() => handleSwitchPersona('rahul')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 1: COMMAND CENTER (DASHBOARD)
// ============================================================================

function CommandCenterView({
  profile,
  readinessScore,
  nextBestMove,
  onCycleTaskStatus,
  onNavigate,
}: {
  profile: StudentProfile;
  readinessScore: number;
  nextBestMove: NextBestMove;
  onCycleTaskStatus: (phaseId: string, taskId: string, explicitStatus?: SkillStatus) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const allTasks = profile.roadmap.flatMap((p) =>
    p.tasks.map((t) => ({ ...t, phaseId: p.id, phaseTitle: p.title }))
  );
  const completedCount = allTasks.filter((t) => t.status === 'Completed').length;
  const activeTasks = allTasks.filter((t) => t.status !== 'Completed').slice(0, 4);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxHours = Math.max(...profile.weeklyHours, 5);

  // SVG Circular Progress Ring calculations
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {profile.educationLevel} • {profile.branchOrStream}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Namaste, {profile.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Your AI Career OS is tracking <span className="text-slate-200 font-medium">{allTasks.length} milestones</span> toward{' '}
            <span className="text-indigo-400 font-medium">{profile.careerGoal}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('agent')}
            className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-sm font-medium text-white flex items-center gap-2 transition-all"
          >
            <Bot className="w-4 h-4 text-indigo-400" />
            Ask Career Agent
          </button>
          <button
            onClick={() => onNavigate('discovery')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-sm font-medium text-white shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all"
          >
            <Compass className="w-4 h-4" />
            Career Discovery
          </button>
        </div>
      </div>

      {/* Top Grid: Readiness Ring + "Your Next Best Move" Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Career Readiness Circular Score Card */}
        <div className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-36 h-36 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-300">Career Readiness</h2>
              <p className="text-xs text-slate-400 mt-0.5">Live milestone & skill index</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {completedCount}/{allTasks.length} Done
            </span>
          </div>

          <div className="my-5 flex items-center justify-center relative">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                className="text-slate-800"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="url(#readinessGrad)"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
              <defs>
                <linearGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-white">{readinessScore}%</span>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Ready
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {profile.currentSkills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/70"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* "YOUR NEXT BEST MOVE" AI SPOTLIGHT CARD */}
        <div className="lg:col-span-8 bg-gradient-to-br from-indigo-950/70 via-slate-900/90 to-purple-950/50 border border-indigo-500/35 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden shadow-xl shadow-indigo-950/30">
          <div className="absolute right-0 top-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/15 border border-indigo-400/30 px-3 py-1 rounded-full">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Your Next Best Move
              </span>
              <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg">
                Impact: {nextBestMove.impactScore}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              {nextBestMove.title}
            </h3>

            <div className="mt-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/90">
              <p className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-1">
                Why the AI Agent recommends this now:
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">{nextBestMove.reason}</p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Updates automatically as you complete roadmap tasks
            </div>
            <div className="flex items-center gap-2.5">
              {nextBestMove.taskId && (
                <button
                  onClick={() => {
                    const found = allTasks.find((t) => t.id === nextBestMove.taskId);
                    if (found) onCycleTaskStatus(found.phaseId, found.id, 'Completed');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Complete Now
                </button>
              )}
              <button
                onClick={() => onNavigate(nextBestMove.targetView)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all"
              >
                {nextBestMove.actionLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Active Roadmap Checklist + Weekly Study Velocity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Milestones Checklist */}
        <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Active Roadmap Milestones</h2>
              <p className="text-xs text-slate-400">Click any task to update status in real time</p>
            </div>
            <button
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Full Roadmap <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {activeTasks.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-950/50 border border-slate-800">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-white">All current milestones completed!</p>
                <p className="text-xs text-slate-400 mt-1">
                  Head to My Roadmap to add advanced projects or explore hackathons.
                </p>
              </div>
            ) : (
              activeTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onCycleTaskStatus(task.phaseId, task.id)}
                  className="p-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/90 hover:border-indigo-500/40 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {task.status === 'In Progress' ? (
                        <Clock className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 group-hover:text-indigo-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-100 group-hover:text-white">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{task.description}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                      task.status === 'In Progress'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Weekly Study Velocity & Matched Opportunities Preview */}
        <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Weekly Upskilling Velocity
              </h2>
              <span className="text-xs font-semibold text-indigo-300">
                {profile.weeklyHours.reduce((a, b) => a + b, 0).toFixed(1)} hrs/wk
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-5">Consistent daily effort beats last-minute cramming</p>

            {/* Custom Responsive Bar Chart */}
            <div className="h-36 flex items-end justify-between gap-2.5 pt-4 px-1">
              {profile.weeklyHours.map((hrs, idx) => {
                const heightPct = Math.round((hrs / maxHours) * 100);
                return (
                  <div key={days[idx]} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-[10px] font-medium text-slate-400">{hrs}h</span>
                    <div className="w-full h-24 bg-slate-800/60 rounded-lg flex items-end overflow-hidden p-0.5">
                      <div
                        className="w-full rounded-md bg-gradient-to-t from-indigo-600 to-purple-500 transition-all duration-500"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">{days[idx]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              <span className="text-white font-semibold">{profile.bookmarkedOpportunityIds.length}</span>{' '}
              opportunities bookmarked
            </div>
            <button
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Opportunities Hub <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 2: AI CAREER DISCOVERY (6-STEP WIZARD)
// ============================================================================

function CareerDiscoveryView({
  profile,
  onSaveRecommendations,
  onAdoptCareer,
}: {
  profile: StudentProfile;
  onSaveRecommendations: (careers: CareerMatch[]) => void;
  onAdoptCareer: (career: CareerMatch) => void;
}) {
  const [step, setStep] = useState<number>(profile.recommendedCareers.length > 0 ? 7 : 1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [educationLevel, setEducationLevel] = useState<EducationLevel>(profile.educationLevel);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [subjects, setSubjects] = useState<string[]>(profile.favoriteSubjects);
  const [workStyle, setWorkStyle] = useState<string>('Building & Experimenting Hands-On');
  const [strengths, setStrengths] = useState<string[]>(['Logical Problem Solving', 'Fast Learner']);
  const [ambition, setAmbition] = useState<string>('Build impactful tech & land a top product role');

  const toggleMulti = (list: string[], item: string, setter: (v: string[]) => void) => {
    if (list.includes(item)) {
      setter(list.filter((i) => i !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    await new Promise((r) => setTimeout(r, 900));
    const results = generateFallbackCareers({
      educationLevel,
      interests,
      subjects,
      workStyle,
      strengths,
      ambition,
    });
    onSaveRecommendations(results);
    setIsAnalyzing(false);
    setStep(7);
  };

  const interestOptions = [
    'Artificial Intelligence',
    'Building Apps & Websites',
    'Visual Design & Art',
    'Healthcare & Biology',
    'Robotics & Electronics',
    'Business & Startups',
    'Data & Numbers',
    'Space & Physics',
  ];

  const subjectOptions = [
    'Mathematics',
    'Computer Programming',
    'Physics',
    'Biology',
    'Chemistry',
    'Art & Craft',
    'Economics & Commerce',
    'English & Communication',
  ];

  const workStyles = [
    'Building & Experimenting Hands-On',
    'Creative Visual Design & Storytelling',
    'Deep Research & Analytical Modeling',
    'Leading Teams & Solving Business Problems',
  ];

  const strengthOptions = [
    'Logical Problem Solving',
    'Creative Thinking',
    'Attention to Detail',
    'Public Speaking & Leadership',
    'Fast Self-Learner',
    'Empathy & User Understanding',
  ];

  const ambitionOptions = [
    'Build impactful tech & land a top product role',
    'Crack top Indian entrance exams (JEE / UCEED / NEET)',
    'Launch my own startup or innovation',
    'Pursue research & higher studies abroad / IITs',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Block 1 • AI Career & Stream Discovery
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">
            Discover Your Ideal Stream, Degree & Career Path
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Tailored for Indian students—mapping interests to Class 11 streams, B.Tech/B.Des degrees, and entrance exams.
          </p>
        </div>

        {step === 7 && (
          <button
            onClick={() => setStep(1)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retake Assessment
          </button>
        )}
      </div>

      {/* Wizard Steps 1-6 */}
      {step <= 6 && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          {/* Progress Bar */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Step {step} of 6</span>
            <span>{Math.round((step / 6) * 100)}% Complete</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
              style={{ width: `${(step / 6) * 100}%` }}
            />
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">1. What is your current education stage?</h2>
              <p className="text-xs text-slate-400">
                We tailor stream choices (MPC/BiPC/Design) for school students and specialization tracks for college students.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(
                  [
                    'Class 10 Completed',
                    'Intermediate / Class 11-12',
                    'Diploma Student',
                    'B.Tech / Undergraduate',
                  ] as EducationLevel[]
                ).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setEducationLevel(lvl)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      educationLevel === lvl
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold text-sm">{lvl}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      {lvl === 'Class 10 Completed' && 'Choosing Class 11 stream & early foundation'}
                      {lvl === 'Intermediate / Class 11-12' && 'Preparing for entrance exams & UG degrees'}
                      {lvl === 'Diploma Student' && 'Exploring lateral entry B.Tech & core skills'}
                      {lvl === 'B.Tech / Undergraduate' && 'Building projects, internships & placements'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">2. Which domains spark your curiosity?</h2>
              <p className="text-xs text-slate-400">Select 2 or more areas you enjoy exploring in your free time.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {interestOptions.map((item) => {
                  const selected = interests.includes(item);
                  return (
                    <button
                      key={item}
                      onClick={() => toggleMulti(interests, item, setInterests)}
                      className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between transition-all ${
                        selected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span>{item}</span>
                      {selected && <Check className="w-4 h-4 text-indigo-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">3. What are your favorite subjects?</h2>
              <p className="text-xs text-slate-400">Pick subjects where concepts feel intuitive to you.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                {subjectOptions.map((subj) => {
                  const selected = subjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      onClick={() => toggleMulti(subjects, subj, setSubjects)}
                      className={`p-3 rounded-xl border text-xs sm:text-sm font-medium text-center transition-all ${
                        selected
                          ? 'bg-purple-600/20 border-purple-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">4. What is your preferred working style?</h2>
              <div className="space-y-2.5 pt-2">
                {workStyles.map((ws) => (
                  <button
                    key={ws}
                    onClick={() => setWorkStyle(ws)}
                    className={`w-full p-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition-all ${
                      workStyle === ws
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{ws}</span>
                    {workStyle === ws && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">5. Pick your top personal strengths</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {strengthOptions.map((str) => {
                  const selected = strengths.includes(str);
                  return (
                    <button
                      key={str}
                      onClick={() => toggleMulti(strengths, str, setStrengths)}
                      className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between transition-all ${
                        selected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span>{str}</span>
                      {selected && <Check className="w-4 h-4 text-indigo-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white">6. What excites you most about the next 4 years?</h2>
              <div className="space-y-2.5 pt-2">
                {ambitionOptions.map((amb) => (
                  <button
                    key={amb}
                    onClick={() => setAmbition(amb)}
                    className={`w-full p-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition-all ${
                      ambition === amb
                        ? 'bg-purple-600/20 border-purple-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{amb}</span>
                    {ambition === amb && <CheckCircle2 className="w-4 h-4 text-purple-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="mt-8 pt-5 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="px-4 py-2 rounded-xl bg-slate-800/80 text-slate-300 disabled:opacity-40 text-sm font-medium flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            {step < 6 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/25"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Mapping Indian Streams & Careers...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Top 3 Career Matches
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results View (Step 7) */}
      {step === 7 && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3">
            <BrainCircuit className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-xs sm:text-sm text-emerald-100">
              AI Analysis Complete! Click <strong>"Adopt Goal & Generate Roadmap"</strong> on any path to auto-build your step-by-step milestone plan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {profile.recommendedCareers.map((career, idx) => (
              <div
                key={career.id}
                className={`rounded-2xl p-6 border transition-all ${
                  idx === 0
                    ? 'bg-gradient-to-br from-indigo-950/60 via-slate-900/90 to-slate-900 border-indigo-500/40 shadow-xl'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      {idx === 0 && (
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500 text-white">
                          #1 Top Match
                        </span>
                      )}
                      <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                        {career.matchPercentage}% Fit
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mt-2">{career.title}</h3>
                    <p className="text-sm text-slate-300 mt-0.5">{career.tagline}</p>
                  </div>

                  <button
                    onClick={() => onAdoptCareer(career)}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition-all"
                  >
                    <Target className="w-4 h-4" />
                    Adopt Goal & Generate Roadmap
                  </button>
                </div>

                <p className="text-sm text-slate-300 mt-4 leading-relaxed bg-slate-950/50 p-3.5 rounded-xl border border-slate-800/80">
                  <strong className="text-indigo-300">Why this fits you: </strong>
                  {career.whyItFits}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                  <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80">
                    <div className="text-[11px] text-slate-400 uppercase font-semibold">
                      Indian Stream & Degree
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-white mt-1">
                      {career.indianStreamOrDegree}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80">
                    <div className="text-[11px] text-slate-400 uppercase font-semibold">
                      Key Entrance Exams
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-indigo-300 mt-1">
                      {career.entranceExams}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80">
                    <div className="text-[11px] text-slate-400 uppercase font-semibold">
                      Starting Package & Growth
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-emerald-300 mt-1">
                      {career.avgStartingSalaryINR}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-400">Core Skills:</span>
                  {career.coreSkills.map((sk) => (
                    <span
                      key={sk}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VIEW 3: MY ROADMAP (DYNAMIC MILESTONE TIMELINE)
// ============================================================================

function RoadmapView({
  profile,
  readinessScore,
  onCycleTaskStatus,
  onAddTask,
  onNavigate,
}: {
  profile: StudentProfile;
  readinessScore: number;
  onCycleTaskStatus: (phaseId: string, taskId: string, explicitStatus?: SkillStatus) => void;
  onAddTask: (phaseIndex: number, task: RoadmapTask) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPhaseIdx, setNewPhaseIdx] = useState(0);
  const [newCategory, setNewCategory] = useState<'Skill' | 'Project' | 'Competition'>('Skill');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(newPhaseIdx, {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom student-added milestone.',
      category: newCategory,
      estimatedTime: '1 Week',
      status: 'Not Started',
      skillsGained: [newCategory],
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Block 2 • Personalized Career Roadmap
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">
            Roadmap to {profile.careerGoal}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Toggle task statuses below—your Readiness Score ({readinessScore}%) and AI Next Best Move sync automatically.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('discovery')}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-medium text-slate-200 flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            Change Goal
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/25"
          >
            <Plus className="w-4 h-4" />
            Add Milestone
          </button>
        </div>
      </div>

      {/* Add Custom Milestone Form Drawer */}
      {showAddModal && (
        <form
          onSubmit={handleCreateTask}
          className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-5 space-y-4 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Add Custom Roadmap Milestone</h3>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Milestone title (e.g., Build Weather CLI)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
            <select
              value={newPhaseIdx}
              onChange={(e) => setNewPhaseIdx(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {profile.roadmap.map((p, i) => (
                <option key={p.id} value={i}>
                  Phase {p.phaseNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Short description or outcome..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center gap-2">
              {(['Skill', 'Project', 'Competition'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    newCategory === cat
                      ? 'bg-indigo-600/25 border-indigo-500 text-indigo-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Save Task
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Vertical Timeline of Phases */}
      <div className="space-y-6 relative">
        {profile.roadmap.map((phase) => {
          const completedInPhase = phase.tasks.filter((t) => t.status === 'Completed').length;
          const phasePct =
            phase.tasks.length > 0 ? Math.round((completedInPhase / phase.tasks.length) * 100) : 0;

          return (
            <div
              key={phase.id}
              className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 relative"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                      {phase.duration}
                    </span>
                    <span className="text-xs text-slate-400">
                      {completedInPhase}/{phase.tasks.length} Completed
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1.5">{phase.title}</h2>
                  <p className="text-xs text-slate-400">{phase.subtitle}</p>
                </div>

                <div className="w-32">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Progress</span>
                    <span className="font-semibold text-indigo-400">{phasePct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${phasePct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {phase.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      task.status === 'Completed'
                        ? 'bg-emerald-950/15 border-emerald-500/25'
                        : task.status === 'In Progress'
                        ? 'bg-amber-950/10 border-amber-500/30'
                        : 'bg-slate-950/60 border-slate-800/90'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        onClick={() => onCycleTaskStatus(phase.id, task.id)}
                        className="mt-0.5 shrink-0"
                        title="Click to cycle status"
                      >
                        {task.status === 'Completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : task.status === 'In Progress' ? (
                          <Clock className="w-5 h-5 text-amber-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-500 hover:text-indigo-400" />
                        )}
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              task.status === 'Completed'
                                ? 'line-through text-slate-400'
                                : 'text-white'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {task.category}
                          </span>
                          <span className="text-[11px] text-slate-400">• {task.estimatedTime}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{task.description}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {task.skillsGained.map((s) => (
                            <span
                              key={s}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                            >
                              +{s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Explicit Status Selector Pills */}
                    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0 self-start sm:self-center">
                      {(['Not Started', 'In Progress', 'Completed'] as SkillStatus[]).map((st) => (
                        <button
                          key={st}
                          onClick={() => onCycleTaskStatus(phase.id, task.id, st)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                            task.status === st
                              ? st === 'Completed'
                                ? 'bg-emerald-600 text-white'
                                : st === 'In Progress'
                                ? 'bg-amber-600 text-white'
                                : 'bg-slate-700 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {st === 'Not Started' ? 'Todo' : st === 'In Progress' ? 'Doing' : 'Done'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 4: OPPORTUNITIES HUB (CURATED RADAR WITH SKILL MATCHING)
// ============================================================================

function OpportunitiesHubView({
  profile,
  onToggleBookmark,
}: {
  profile: StudentProfile;
  onToggleBookmark: (id: string) => void;
}) {
  const [filterType, setFilterType] = useState<string>('All');
  const [onlyMyLevel, setOnlyMyLevel] = useState<boolean>(false);

  const enrichedOpportunities = useMemo(() => {
    return OPPORTUNITIES_DATA.map((opp) => {
      const userSkillsLower = profile.currentSkills.map((s) => s.toLowerCase());
      const matchedSkills = opp.requiredSkills.filter((req) =>
        userSkillsLower.some((us) => us.includes(req.toLowerCase()) || req.toLowerCase().includes(us))
      );
      const levelBonus = opp.educationLevels.includes(profile.educationLevel) ? 35 : 0;
      const skillScore =
        opp.requiredSkills.length > 0
          ? Math.round((matchedSkills.length / opp.requiredSkills.length) * 55)
          : 40;
      const matchScore = Math.min(98, Math.max(45, 10 + levelBonus + skillScore));
      return { ...opp, matchScore, matchedSkills };
    })
      .filter((opp) => (filterType === 'All' ? true : opp.type === filterType))
      .filter((opp) =>
        onlyMyLevel ? opp.educationLevels.includes(profile.educationLevel) : true
      )
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [profile.currentSkills, profile.educationLevel, filterType, onlyMyLevel]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Block 5 • Curated Opportunities Radar
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">
            Hackathons, Internships & Scholarships
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ranked dynamically by your current skills ({profile.currentSkills.length}) and education stage ({profile.educationLevel}).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          Curated Verified Sample Data for Student Guidance
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 border border-slate-800 p-3 rounded-2xl">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Hackathon', 'Internship', 'Scholarship', 'Competition'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterType === type
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {type === 'All' ? 'All Opportunities' : `${type}s`}
            </button>
          ))}
        </div>

        <button
          onClick={() => setOnlyMyLevel(!onlyMyLevel)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-2 transition-all ${
            onlyMyLevel
              ? 'bg-purple-600/20 border-purple-500 text-purple-200'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Eligible for {profile.educationLevel} Only
        </button>
      </div>

      {/* Opportunities Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {enrichedOpportunities.map((opp) => {
          const isBookmarked = profile.bookmarkedOpportunityIds.includes(opp.id);
          return (
            <div
              key={opp.id}
              className="bg-slate-900/75 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                      {opp.type}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      {opp.matchScore}% Profile Match
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      Verified Sample Data
                    </span>
                  </div>

                  <button
                    onClick={() => onToggleBookmark(opp.id)}
                    className={`p-2 rounded-xl border transition-all ${
                      isBookmarked
                        ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Opportunity'}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-white mt-3">{opp.title}</h3>
                <p className="text-xs text-indigo-300 font-medium mt-0.5">{opp.organizer}</p>
                <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
                  {opp.description}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>
                      <strong className="text-slate-200">Eligibility:</strong> {opp.eligibility}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-purple-400" />
                      {opp.mode}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      Deadline: {opp.deadline}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Reward / Stipend</div>
                  <div className="text-xs font-semibold text-emerald-300">{opp.stipendOrPrize}</div>
                </div>
                <a
                  href={opp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 5: PERSONAL AI CAREER AGENT (BLOCK 8 - CONTEXT-AWARE SPLIT SCREEN)
// ============================================================================

function AIAgentView({
  profile,
  customApiKey,
  onSendMessage,
  onApplyAgentAction,
}: {
  profile: StudentProfile;
  customApiKey: string;
  onSendMessage: (msg: string) => Promise<void>;
  onApplyAgentAction: (msgId: string, action: AgentActionSuggestion) => void;
}) {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [profile.chatHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    const text = input.trim();
    setInput('');
    setIsSending(true);
    await onSendMessage(text);
    setIsSending(false);
  };

  const quickPrompts = [
    'Generate my 7-day study sprint plan',
    'Which project should I build next for GitHub?',
    'Which hackathons or internships fit my skills?',
  ];

  const completedTasks = profile.roadmap
    .flatMap((p) => p.tasks)
    .filter((t) => t.status === 'Completed');

  const pendingTasks = profile.roadmap
    .flatMap((p) => p.tasks)
    .filter((t) => t.status !== 'Completed');

  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
          Block 8 • Connected Personal AI Career Agent
        </span>
        <h1 className="text-2xl font-bold text-white mt-1">CareerPilot AI Agent</h1>
        <p className="text-sm text-slate-400">
          Reads your live profile, completed roadmap tasks, and skill gaps to generate actionable plans.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[560px]">
        {/* Left Panel: Live Student Context Memory */}
        <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-bold text-white">Live Agent Memory</h2>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Synced
              </span>
            </div>

            <div>
              <div className="text-[11px] uppercase text-slate-400 font-semibold">Student & Stage</div>
              <div className="text-sm font-semibold text-white mt-0.5">{profile.name}</div>
              <div className="text-xs text-slate-400">{profile.educationLevel}</div>
            </div>

            <div>
              <div className="text-[11px] uppercase text-slate-400 font-semibold">Target Career Goal</div>
              <div className="text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1.5 rounded-lg mt-1">
                {profile.careerGoal}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase text-slate-400 font-semibold mb-1.5">
                Verified Skills ({profile.currentSkills.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.currentSkills.map((s) => (
                  <span
                    key={s}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase text-slate-400 font-semibold mb-1">
                Progress Snapshot
              </div>
              <div className="text-xs text-slate-300 space-y-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>✅ {completedTasks.length} milestones completed</div>
                <div>⏳ {pendingTasks.length} upcoming milestones</div>
                <div>🔖 {profile.bookmarkedOpportunityIds.length} saved opportunities</div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-800">
            Engine:{' '}
            <span className="text-slate-200 font-medium">
              {customApiKey ? 'Google Gemini 2.5 Flash (API Connected)' : 'CareerPilot Context Engine'}
            </span>
          </div>
        </div>

        {/* Right Panel: Interactive Actionable Chat */}
        <div className="lg:col-span-8 bg-slate-900/80 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
          {/* Messages Feed */}
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[430px]">
            {profile.chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-slate-950/90 border border-slate-800 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}

                  {/* Actionable Roadmap Injection Buttons */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-800/90 flex flex-wrap gap-2">
                      {msg.actions.map((act) => (
                        <button
                          key={act.id}
                          disabled={act.applied}
                          onClick={() => onApplyAgentAction(msg.id, act)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            act.applied
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                              : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/40'
                          }`}
                        >
                          {act.applied ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Added to Roadmap
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" /> {act.label}
                            </>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-indigo-300 bg-slate-950/60 border border-slate-800 px-3.5 py-2.5 rounded-xl w-fit">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Analyzing your roadmap & skill gaps...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-4 py-2.5 bg-slate-950/60 border-t border-slate-800/80 flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => setInput(qp)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/70 transition-all"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask CareerPilot anything about ${profile.careerGoal}...`}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold flex items-center gap-1.5 transition-all"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 6: PROFILE & SETTINGS (EDIT PROFILE + OPTIONAL GEMINI API KEY)
// ============================================================================

function ProfileSettingsView({
  profile,
  customApiKey,
  onSaveApiKey,
  onUpdateProfile,
  onResetDemo,
}: {
  profile: StudentProfile;
  customApiKey: string;
  onSaveApiKey: (key: string) => void;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
  onResetDemo: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(profile.educationLevel);
  const [branchOrStream, setBranchOrStream] = useState(profile.branchOrStream);
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  const [cityState, setCityState] = useState(profile.cityState);
  const [newSkill, setNewSkill] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState(customApiKey);

  useEffect(() => {
    setName(profile.name);
    setEducationLevel(profile.educationLevel);
    setBranchOrStream(profile.branchOrStream);
    setCareerGoal(profile.careerGoal);
    setCityState(profile.cityState);
  }, [profile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim() || profile.name,
      avatarInitials: (name.trim() || profile.name)
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2),
      educationLevel,
      branchOrStream,
      careerGoal,
      cityState,
    });
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    if (!profile.currentSkills.includes(newSkill.trim())) {
      onUpdateProfile({ currentSkills: [...profile.currentSkills, newSkill.trim()] });
    }
    setNewSkill('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Student Identity & System Config
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Profile & AI Settings</h1>
        </div>
        <button
          onClick={onResetDemo}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>

      {/* Student Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-white">Academic & Career Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Education Level</label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Class 10 Completed">Class 10 Completed</option>
              <option value="Intermediate / Class 11-12">Intermediate / Class 11-12</option>
              <option value="Diploma Student">Diploma Student</option>
              <option value="B.Tech / Undergraduate">B.Tech / Undergraduate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Branch / Stream</label>
            <input
              type="text"
              value={branchOrStream}
              onChange={(e) => setBranchOrStream(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">City & State</label>
            <input
              type="text"
              value={cityState}
              onChange={(e) => setCityState(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Target Career Goal</label>
            <input
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Skills Manager */}
        <div className="pt-2">
          <label className="block text-xs text-slate-400 mb-2">Current Skills Inventory</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {profile.currentSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg bg-indigo-500/15 text-indigo-200 border border-indigo-500/30"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProfile({
                      currentSkills: profile.currentSkills.filter((s) => s !== skill),
                    })
                  }
                  className="hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill (e.g., React, Figma, SQL)..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
            >
              + Add Skill
            </button>
          </div>
        </div>

        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25"
          >
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* Optional Live Gemini API Key Configuration */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Optional Google Gemini API Key</h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          CareerPilot AI works out-of-the-box with its built-in context-aware engine. Optionally paste a Google AI Studio Gemini API key below to enable live <code className="text-indigo-300">gemini-2.5-flash</code> responses in the AI Career Agent.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="AIzaSy..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={() => onSaveApiKey(apiKeyInput)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white text-xs sm:text-sm font-semibold transition-all"
          >
            Save API Key
          </button>
        </div>
      </div>
    </div>
  );
}