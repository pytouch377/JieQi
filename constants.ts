import { SolarTerm } from './types';


export const SOLAR_TERMS: SolarTerm[] = [
  // Spring
  { id: 1, name: "立春", pinyin: "Lìchūn", translation: "春季开始", season: "Spring", approxDate: "Feb 4", color: "#bef264", description: "春回大地，万物复苏。", phenology: "东风解冻，蛰虫始振，鱼陟负冰。", wellness: "春捂防寒，护好头颈与脚踝，早睡早起迎春气。" },
  { id: 2, name: "雨水", pinyin: "Yǔshuǐ", translation: "降雨开始", season: "Spring", approxDate: "Feb 19", color: "#a3e635", description: "降雨增多，草木萌动。", phenology: "獭祭鱼，鸿雁来，草木萌动。", wellness: "防湿防寒，少酸多甘，养脾胃正当时。" },
  { id: 3, name: "惊蛰", pinyin: "Jīngzhé", translation: "春雷乍动", season: "Spring", approxDate: "Mar 5", color: "#84cc16", description: "春雷始鸣，惊醒蛰伏昆虫。", phenology: "桃始华，仓庚鸣，鹰化为鸠。", wellness: "春雷动肝气，宜舒展筋骨、少动怒。" },
  { id: 4, name: "春分", pinyin: "Chūnfēn", translation: "昼夜平分", season: "Spring", approxDate: "Mar 20", color: "#65a30d", description: "昼夜等长，春色正浓。", phenology: "玄鸟至，雷乃发声，始电。", wellness: "昼夜平分，作息与阴阳同步，饮食寒热均衡。" },
  { id: 5, name: "清明", pinyin: "Qīngmíng", translation: "气清景明", season: "Spring", approxDate: "Apr 4", color: "#4d7c0f", description: "天朗气清，春耕开始。", phenology: "桐始华，田鼠化为鴽，虹始见。", wellness: "踏青舒肝，防过敏，饮食清淡少发物。" },
  { id: 6, name: "谷雨", pinyin: "Gǔyǔ", translation: "雨生百谷", season: "Spring", approxDate: "Apr 20", color: "#3f6212", description: "雨水充足，利于谷物生长。", phenology: "萍始生，鸣鸠拂其羽，戴胜降于桑。", wellness: "湿气渐重，健脾祛湿，防风湿关节不适。" },

  // Summer
  { id: 7, name: "立夏", pinyin: "Lìxià", translation: "夏季开始", season: "Summer", approxDate: "May 5", color: "#fca5a5", description: "万物生长，夏日初长。", phenology: "蝼蝈鸣，蚯蚓出，王瓜生。", wellness: "养心安神，午间小憩，饮食清淡忌大汗。" },
  { id: 8, name: "小满", pinyin: "Xiǎomǎn", translation: "物致于此小得盈满", season: "Summer", approxDate: "May 21", color: "#f87171", description: "麦类灌浆，小得盈满。", phenology: "苦菜秀，靡草死，麦秋至。", wellness: "防暑防湿，少食生冷油腻，护好脾胃。" },
  { id: 9, name: "芒种", pinyin: "Mángzhòng", translation: "有芒之谷不可不种", season: "Summer", approxDate: "Jun 5", color: "#ef4444", description: "有芒作物开始播种。", phenology: "螳螂生，鵙始鸣，反舌无声。", wellness: "湿热交蒸，勤补水、勤换衣，防中暑。" },
  { id: 10, name: "夏至", pinyin: "Xiàzhì", translation: "白昼最长", season: "Summer", approxDate: "Jun 21", color: "#dc2626", description: "炎热将至，白昼最长。", phenology: "鹿角解，蜩始鸣，半夏生。", wellness: "阳极阴生，晚睡早起，午休养心、忌贪凉。" },
  { id: 11, name: "小暑", pinyin: "Xiǎoshǔ", translation: "小热", season: "Summer", approxDate: "Jul 7", color: "#b91c1c", description: "天气开始炎热，但未极点。", phenology: "温风至，蟋蟀居壁，鹰始鸷。", wellness: "心静自然凉，饮食清淡，防暑降温不贪冰。" },
  { id: 12, name: "大暑", pinyin: "Dàshǔ", translation: "大热", season: "Summer", approxDate: "Jul 22", color: "#991b1b", description: "一年中最热的时期。", phenology: "腐草为萤，土润溽暑，大雨时行。", wellness: "一年最热，防暑祛湿，忌暴晒与剧烈运动。" },

  // Autumn
  { id: 13, name: "立秋", pinyin: "Lìqiū", translation: "秋季开始", season: "Autumn", approxDate: "Aug 7", color: "#fcd34d", description: "凉风至，秋季开始。", phenology: "凉风至，白露降，寒蝉鸣。", wellness: "秋燥初起，润肺防燥，贴秋膘宜适度。" },
  { id: 14, name: "处暑", pinyin: "Chǔshǔ", translation: "出暑", season: "Autumn", approxDate: "Aug 23", color: "#fbbf24", description: "炎热暑气即将结束。", phenology: "鹰乃祭鸟，天地始肃，禾乃登。", wellness: "暑气渐消，早睡早起，防秋乏、润肺燥。" },
  { id: 15, name: "白露", pinyin: "Báilù", translation: "露凝而白", season: "Autumn", approxDate: "Sep 7", color: "#f59e0b", description: "天气转凉，夜间露水凝结。", phenology: "鸿雁来，玄鸟归，群鸟养羞。", wellness: "昼夜温差大，及时添衣，防感冒与过敏。" },
  { id: 16, name: "秋分", pinyin: "Qiūfēn", translation: "昼夜平分", season: "Autumn", approxDate: "Sep 23", color: "#d97706", description: "昼夜平分，秋意渐浓。", phenology: "雷始收声，蛰虫坯户，水始涸。", wellness: "阴阳平分，润燥养肺，作息规律收敛神气。" },
  { id: 17, name: "寒露", pinyin: "Hánlù", translation: "露水寒冷", season: "Autumn", approxDate: "Oct 8", color: "#b45309", description: "露水寒冷，将欲凝结。", phenology: "鸿雁来宾，雀入大水为蛤，菊有黄华。", wellness: "寒气渐盛，护脚保暖，防寒防燥。" },
  { id: 18, name: "霜降", pinyin: "Shuāngjiàng", translation: "气肃而凝", season: "Autumn", approxDate: "Oct 23", color: "#92400e", description: "天气渐冷，初霜出现。", phenology: "豺乃祭兽，草木黄落，蛰虫咸俯。", wellness: "初霜冻人，保暖防寒，润燥健脾。" },

  // Winter
  { id: 19, name: "立冬", pinyin: "Lìdōng", translation: "冬季开始", season: "Winter", approxDate: "Nov 7", color: "#93c5fd", description: "万物收藏，冬季开始。", phenology: "水始冰，地始冻，雉入大水为蜃。", wellness: "冬藏开始，早睡晚起，温补适度忌过燥。" },
  { id: 20, name: "小雪", pinyin: "Xiǎoxuě", translation: "小雪纷飞", season: "Winter", approxDate: "Nov 22", color: "#60a5fa", description: "气温下降，开始降雪。", phenology: "虹藏不见，天气上升地气下降，闭塞而成冬。", wellness: "防寒保暖，护心脑血管，适度晒太阳。" },
  { id: 21, name: "大雪", pinyin: "Dàxuě", translation: "瑞雪兆丰年", season: "Winter", approxDate: "Dec 7", color: "#3b82f6", description: "降雪量增多，地面积雪。", phenology: "鹖鴠不鸣，虎始交，荔挺出。", wellness: "进补好时节，温补御寒，防呼吸道疾病。" },
  { id: 22, name: "冬至", pinyin: "Dōngzhì", translation: "极致之冬", season: "Winter", approxDate: "Dec 21", color: "#2563eb", description: "白昼最短，寒冷将至。", phenology: "蚯蚓结，麋角解，水泉动。", wellness: "阴极阳生，保暖护阳，饺子汤圆暖身心。" },
  { id: 23, name: "小寒", pinyin: "Xiǎohán", translation: "寒冷", season: "Winter", approxDate: "Jan 5", color: "#1d4ed8", description: "气候开始寒冷。", phenology: "雁北乡，鹊始巢，雉始雊。", wellness: "一年将至最冷，防寒防冻，护好心脑血管。" },
  { id: 24, name: "大寒", pinyin: "Dàhán", translation: "极寒", season: "Winter", approxDate: "Jan 20", color: "#1e40af", description: "一年中最寒冷的时候。", phenology: "鸡乳，征鸟厉疾，水泽腹坚。", wellness: "极寒之时，藏精蓄锐，温补防寒待春来。" },
];