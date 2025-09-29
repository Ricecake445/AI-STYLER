
import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import type { ImageFile, StyleAnalysis, Theme } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Helper to convert File object to Gemini's format
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const parseAnalysisResponse = (text: string): StyleAnalysis => {
    const analysis: StyleAnalysis = {
        skinTone: "분석 중...",
        bodyShape: "분석 중...",
        currentStyle: "분석 중...",
        clothingRecommendations: [],
        hairstyleRecommendations: [],
    };

    const skinToneMatch = text.match(/피부 톤 분석:\s*([\s\S]*?)\n\n/);
    if (skinToneMatch) analysis.skinTone = skinToneMatch[1].trim();

    const bodyShapeMatch = text.match(/체형 분석:\s*([\s\S]*?)\n\n/);
    if (bodyShapeMatch) analysis.bodyShape = bodyShapeMatch[1].trim();

    const currentStyleMatch = text.match(/기존 착장 분석:\s*([\s\S]*?)\n\n/);
    if (currentStyleMatch) analysis.currentStyle = currentStyleMatch[1].trim();

    const clothingRegex = /의상 스타일 제안:\s*([\s\S]*?)\n\n/;
    const clothingMatch = text.match(clothingRegex);
    if (clothingMatch) {
        analysis.clothingRecommendations = clothingMatch[1].split('\n').map(item => item.trim()).filter(Boolean);
    }

    const hairRegex = /헤어스타일 제안:\s*([\s\S]*)/;
    const hairMatch = text.match(hairRegex);
    if (hairMatch) {
        analysis.hairstyleRecommendations = hairMatch[1].split('\n').map(item => item.trim()).filter(Boolean);
    }
    
    return analysis;
};


export const getStyleAnalysis = async (imageFile: ImageFile, theme: Theme): Promise<StyleAnalysis> => {
  const imagePart = await fileToGenerativePart(imageFile.file);
  const prompt = `
    당신은 전문 AI 패션 컨설턴트입니다. 제공된 전신 사진을 분석하여, 체형, 자세, 피부 톤, 현재 의상, 얼굴형을 종합적으로 고려해 개인화된 스타일링을 제안해주세요.
    선택된 테마는 '${theme}'입니다. 이 테마에 맞춰 분석 및 제안을 해주세요.

    응답은 반드시 아래의 형식을 엄격하게 지켜주세요:

    피부 톤 분석: [사용자의 피부 톤 분석 결과 (예: 웜톤, 쿨톤, 뉴트럴톤)]

    체형 분석: [사용자의 체형 분석 결과 (예: 아워글라스, 사각형, 삼각형 등)에 대한 상세한 설명]

    기존 착장 분석: [사진 속 의상의 색상, 아이템, 전반적인 분위기에 대한 상세한 분석]

    의상 스타일 제안:
    - [첫 번째 의상 스타일 제안. 상의, 하의, 아우터, 신발, 액세서리를 구체적으로 묘사. (5개 이상 제안)]
    - [두 번째 의상 스타일 제안]
    - [세 번째 의상 스타일 제안]
    - [네 번째 의상 스타일 제안]
    - [다섯 번째 의상 스타일 제안]

    헤어스타일 제안:
    - [첫 번째 헤어스타일 제안. 얼굴형과 추천 의상 스타일에 어울리는 스타일. (3개 이상 제안)]
    - [두 번째 헤어스타일 제안]
    - [세 번째 헤어스타일 제안]
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
    });
    const text = response.text;
    return parseAnalysisResponse(text);
  } catch (error) {
    console.error("Error getting style analysis:", error);
    throw new Error("AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  }
};

export const getVirtualTryOnImage = async (imageFile: ImageFile, outfitDescription: string): Promise<string | null> => {
    if (!outfitDescription) {
        console.warn("Outfit description is empty, skipping virtual try-on.");
        return null;
    }

    const imagePart = await fileToGenerativePart(imageFile.file);
    const prompt = `
      제공된 인물 사진을 기반으로, 의상만 '${outfitDescription}' 스타일로 자연스럽게 변경해주세요.
      인물의 얼굴, 포즈, 체형, 그리고 배경은 절대 변경하지 마세요. 오직 의상과 헤어스타일만 극도로 현실감 있게 편집해주세요. 결과물은 고화질 이미지여야 합니다.
    `;
    
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        return null;

    } catch (error) {
        console.error("Error getting virtual try-on image:", error);
        throw new Error("가상 착용 이미지 생성 중 오류가 발생했습니다.");
    }
};
