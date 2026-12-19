export interface SolarTerm {
  id: number;
  name: string;
  pinyin: string;
  translation: string;
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  approxDate: string; // e.g., "Feb 4"
  color: string;
  description: string;
  phenology: string; // 物候一句
  wellness: string;  // 养生一句
}

export interface GeminiInsightData {
  poem: string;
  advice: string;
  food: string;
}
