
import { GoogleGenAI, Type } from "@google/genai";
import { AIReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSymptoms = async (
  symptoms: string,
  vitals: any,
  history: string[],
  currentMedications: string[]
): Promise<AIReport> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `
      你是一位资深的医疗诊断专家。请根据以下患者信息进行综合临床分析：
      症状：${symptoms}
      体征：血压 ${vitals.bloodPressure}, 心率 ${vitals.heartRate}, 体温 ${vitals.temperature}, 体重 ${vitals.weight}kg
      既往病史：${history.join(", ")}
      目前用药情况：${currentMedications.join(", ") || "无"}

      请特别注意：
      - 考虑患者当前的用药是否与现有症状有关（副作用或药物相互作用）。
      - 根据病史和用药背景提供更精准的建议。

      请提供：
      1. 症状总结
      2. 疑似可能的疾病列表
      3. 建议进行的进一步检查项目（包含项目名称、类别、以及为什么建议这个检查）
      4. 给患者的初步建议
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          possibleConditions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          recommendedExams: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["id", "name", "category", "reason"]
            }
          },
          advice: { type: Type.STRING }
        },
        required: ["summary", "possibleConditions", "recommendedExams", "advice"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generatePrescription = async (diagnosis: string, patientInfo: any, currentMedications: string[]): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `根据诊断：${diagnosis}，为患者（${patientInfo.name}, ${patientInfo.age}岁）生成一份详细的处方建议。
    注意：患者目前正在服用：${currentMedications.join(", ") || "无"}。
    请确保新开药物与现有药物无严重相互作用。
    包含药物名称、用法用量、注意事项。请使用Markdown格式输出。`
  });
  return response.text;
};
