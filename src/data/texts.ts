import { TextMetadata, Difficulty } from '@/types/game';

const easyTexts: string[] = [
  "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet.",
  "Practice makes perfect. The more you type, the faster you become. Keep going and never give up.",
  "Hello world. This is a simple typing test. Type each character carefully and accurately.",
  "The sun is shining. Birds are singing. It is a beautiful day to practice typing skills.",
  "Learning to type fast is an important skill. It helps you work more efficiently every day.",
];

const mediumTexts: string[] = [
  "Programming is the art of telling a computer what to do. It requires patience, logic, and creativity to solve complex problems.",
  "The internet has revolutionized how we communicate, learn, and work. Information is now available at our fingertips instantly.",
  "Coffee is more than just a beverage; it's a ritual that brings people together and fuels productivity around the world.",
  "Technology continues to evolve at an unprecedented pace, transforming industries and creating new opportunities for innovation.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts. Never stop learning and growing.",
];

const hardTexts: string[] = [
  "Quantum computing represents a paradigm shift in computational capabilities, leveraging quantum mechanical phenomena like superposition and entanglement to process information in fundamentally different ways than classical computers.",
  "The cryptocurrency ecosystem has introduced novel concepts of decentralized finance, challenging traditional banking institutions and prompting regulatory frameworks to evolve accordingly across jurisdictions worldwide.",
  "Machine learning algorithms continuously refine their predictive capabilities through iterative training processes, optimizing parameters to minimize loss functions and improve generalization on unseen datasets.",
  "Cybersecurity professionals must constantly adapt their strategies to counteract sophisticated threat actors who exploit zero-day vulnerabilities and employ advanced persistent threat techniques.",
  "The intersection of artificial intelligence and healthcare promises revolutionary diagnostics, personalized treatment protocols, and drug discovery processes that could fundamentally transform patient outcomes.",
];

const insaneTexts: string[] = [
  "The juxtaposition of quantum chromodynamics with electroweak unification theories exemplifies the Standard Model's elegance, yet physicists acknowledge its incompleteness regarding gravitational interactions and dark matter phenomenology; consequently, supersymmetric extensions and string-theoretic frameworks continue garnering substantial research investment despite experimental verification challenges.",
  "Neuroplasticity mechanisms underlying memory consolidation involve intricate synaptic remodeling processes, including long-term potentiation and depression, modulated by neurotransmitter concentrations, receptor densities, and epigenetic modifications that collectively determine cognitive flexibility and learning efficiency throughout an organism's lifespan.",
  "Contemporary macroeconomic policy deliberations increasingly incorporate heterodox perspectives challenging neoclassical equilibrium assumptions, particularly regarding endogenous money creation, sectoral balance dynamics, and the efficacy of monetary versus fiscal interventions during liquidity trap conditions and secular stagnation scenarios.",
];

function calculatePunctuationDensity(text: string): number {
  const punctuation = text.match(/[.,!?;:'"()-]/g) || [];
  return punctuation.length / text.length;
}

function createTextMetadata(text: string, difficulty: Difficulty, index: number): TextMetadata {
  return {
    id: `${difficulty}-${index}`,
    text,
    difficulty,
    length: text.length,
    language: 'en',
    punctuationDensity: calculatePunctuationDensity(text),
    category: 'general',
  };
}

export const textLibrary: TextMetadata[] = [
  ...easyTexts.map((text, i) => createTextMetadata(text, 'easy', i)),
  ...mediumTexts.map((text, i) => createTextMetadata(text, 'medium', i)),
  ...hardTexts.map((text, i) => createTextMetadata(text, 'hard', i)),
  ...insaneTexts.map((text, i) => createTextMetadata(text, 'insane', i)),
];

export function getRandomText(difficulty?: Difficulty): TextMetadata {
  const filtered = difficulty 
    ? textLibrary.filter(t => t.difficulty === difficulty)
    : textLibrary;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function getTextsByDifficulty(difficulty: Difficulty): TextMetadata[] {
  return textLibrary.filter(t => t.difficulty === difficulty);
}
