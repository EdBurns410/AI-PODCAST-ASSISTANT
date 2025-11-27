export type VoiceOption = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface Schedule {
  enabled: boolean;
  frequency: 'daily' | 'weekdays' | 'weekly';
  time: string; // HH:MM format
}

export interface UserMemory {
    id: string;
    question: string;
    answer: string;
    timestamp: string;
}

export interface PersonalDetails {
    profession?: string;
    familyStatus?: 'single' | 'in_relationship' | 'married' | 'with_children' | 'prefer_not_say';
    gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_say';
    healthGoals?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  interests: string[];
  detailedInterests: string;
  location: string; // e.g., "San Francisco, USA"
  goals: {
    money: string;
    life: string;
  };
  preferences: {
    length: 'short' | 'medium' | 'deep';
    tone: 'playful' | 'serious' | 'neutral';
    audioVsReading: number; // 0-100, 0 is all audio, 100 is all reading
    voice: VoiceOption;
  };
  schedule: Schedule;
  orbits: Orbit[];
  deepDiveTopics: string[];
  mutedTopics: string[];
  settings: {
      emailIntegration: boolean;
  };
  memory: UserMemory[];
  topicHistory: string[];
  personalDetails?: PersonalDetails;
}

// FIX: Made uri and title optional to match the type from @google/genai SDK.
interface WebSource { web: { uri?: string; title?: string; } }
interface MapsSource { maps: { uri?: string; title?: string; } }
export type GroundingChunk = WebSource | MapsSource;


export interface ArticleSection {
    heading: string;
    content: string;
    imageBase64?: string | null;
    deeperDiveContent?: string | null;
    summary?: string | null;
    simplifiedContent?: string | null;
}

export interface BriefingData {
  article: ArticleSection[];
  podcastScript: string;
  tasks: Task[];
  keyTopics: string[];
  sources?: GroundingChunk[];
}

export interface OrbitCustomization {
  customTopic?: string;
  schedule?: 'now' | 'tomorrow_morning';
}

export interface Orbit {
  id: string;
  generatedAt: string; // ISO string
  status: 'generating' | 'completed' | 'failed';
  briefing: BriefingData | null;
  customization: OrbitCustomization | null;
}


export interface Task {
  id: string;
  text: string;
  type: 'finance' | 'learning' | 'health' | 'admin' | 'fun' | 'other' | 'email';
  priority: 'now' | 'this week' | 'later';
  time: number; // in minutes
  completed: boolean;
}

// New types for Auth Service
export type UserCredentials = { name: string; email: string; pass: string; };
export type CurrentUser = { name: string; email: string; };
export type OnboardingData = Omit<UserProfile, 'orbits' | 'deepDiveTopics' | 'settings' | 'email' | 'memory' | 'topicHistory' | 'personalDetails' | 'mutedTopics'>;