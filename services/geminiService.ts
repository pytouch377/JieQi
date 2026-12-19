import { GoogleGenAI, Type } from "@google/genai";
import { GeminiInsightData, SolarTerm } from "../types";

const apiKey = process.env.API_KEY || '';

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateTermInsight = async (term: SolarTerm): Promise<GeminiInsightData> => {
  if (!ai) {
    // 无 API Key 时的本地兜底内容，页面独立运行不报错
    const bySeason: Record<string, GeminiInsightData> = {
      Spring: { poem: "春有百花秋有月，\n夏有凉风冬有雪。", advice: "顺应春生之气，早睡早起，多到户外舒展筋骨。", food: "春笋、荠菜、韭菜等时令鲜蔬。" },
      Summer: { poem: "接天莲叶无穷碧，\n映日荷花别样红。", advice: "夏日养心，午间小憩，饮食清淡、注意补水。", food: "绿豆汤、莲子、苦瓜等清热食材。" },
      Autumn: { poem: "停车坐爱枫林晚，\n霜叶红于二月花。", advice: "秋燥伤肺，宜润燥养阴，早睡早起收敛神气。", food: "梨、百合、银耳、山药等润燥食材。" },
      Winter: { poem: "晚来天欲雪，\n能饮一杯无。", advice: "冬宜藏养，早睡晚起，注意保暖、适度进补。", food: "羊肉、白萝卜、黑芝麻等温补食材。" },
    };
    return bySeason[term.season] || bySeason.Spring;
  }

  const prompt = `
    你是一位精通中国传统文化、二十四节气和中医养生的专家。
    用户正在查询节气：${term.name}。
    
    请提供以下内容（全部使用中文）：
    1. 一首关于这个节气的简短诗词（五言或七言绝句，或者优美的短句），富有文学意境。
    2. 针对现代生活节奏的“养生”建议，切实可行。
    3. 这个节气推荐食用的一到两种时令食材或菜肴。
    
    保持语气平和、智慧且富有美感。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            poem: { type: Type.STRING },
            advice: { type: Type.STRING },
            food: { type: Type.STRING }
          },
          required: ['poem', 'advice', 'food']
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GeminiInsightData;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      poem: "春有百花秋有月，\n夏有凉风冬有雪。\n若无闲事挂心头，\n便是人间好时节。",
      advice: "顺应天时，早睡早起，保持心情舒畅。",
      food: "时令蔬菜与清茶。"
    };
  }
};