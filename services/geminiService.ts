
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ReferenceResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export const continueWriting = async (currentContent: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Đây là một phần của câu chuyện hoặc nhật ký: "${currentContent}". Hãy viết tiếp một đoạn văn ngắn khoảng 3-5 câu tiếp theo theo mạch cảm xúc này. Trả về chỉ văn bản được viết tiếp.`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Lỗi khi kết nối với AI. Vui lòng thử lại.";
  }
};

export const enhanceWriting = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Hãy làm cho đoạn văn sau trở nên trau chuốt, giàu hình ảnh và cảm xúc hơn, giữ nguyên nội dung gốc: "${text}". Trả về chỉ văn bản đã được cải thiện.`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    return text;
  }
};

export const lookupWord = async (word: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Hãy tra cứu từ/cụm từ sau theo phong cách Từ điển Tiếng Việt chuẩn mực (như của Hoàng Phê): "${word}". 
      Yêu cầu cấu trúc trả về:
      1. Từ loại (Danh từ, Động từ, Tính từ...).
      2. Định nghĩa chính xác và đầy đủ.
      3. Các nghĩa mở rộng hoặc sắc thái biểu cảm đặc thù.
      4. Từ đồng nghĩa và từ trái nghĩa.
      5. Ít nhất 2 ví dụ đặt câu thực tế.
      Sử dụng ngôn ngữ học thuật nhưng dễ hiểu cho người viết lách.`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Lookup Error:", error);
    return "Không tìm thấy thông tin chính xác cho từ này.";
  }
};

export const suggestWordsByIdea = async (idea: string, imageData?: string): Promise<string> => {
  try {
    let parts: any[] = [];
    
    if (imageData) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData.split(',')[1],
        },
      });
      parts.push({
        text: `Dựa trên hình ảnh này và ý tưởng của người viết: "${idea}", hãy gợi ý 5-7 từ vựng, tính từ hoặc thành ngữ đắt giá nhất để miêu tả. Giải thích ngắn gọn lý do chọn từ đó dựa trên các chi tiết trong ảnh.`,
      });
    } else {
      parts.push({
        text: `Người viết đang muốn diễn tả ý tưởng/cảm xúc này nhưng chưa tìm được từ phù hợp: "${idea}". Hãy gợi ý 5-7 từ vựng, tính từ hoặc thành ngữ đắt giá nhất từ kho tàng tiếng Việt kèm giải thích ngắn gọn tại sao nên dùng trong văn chương.`,
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
    });
    return response.text || "";
  } catch (error) {
    console.error("Suggestion Error:", error);
    return "Không thể đưa ra gợi ý lúc này.";
  }
};

export const referenceLookup = async (query: string): Promise<ReferenceResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Bạn là một trợ lý bách khoa toàn thư cho nhà văn. Hãy trả lời câu hỏi sau một cách chính xác về lịch sử, địa lý, văn hóa hoặc đồ vật: "${query}". Sử dụng dữ liệu thực tế. Nếu là mốc thời gian, hãy mô tả bối cảnh xã hội. Nếu là đồ vật, hãy mô tả hình dáng và công dụng.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Nguồn tham khảo",
      uri: chunk.web?.uri || "",
    })).filter((s: any) => s.uri) || [];

    return { text, sources };
  } catch (error) {
    console.error("Reference Error:", error);
    return { text: "Lỗi tra cứu thông tin.", sources: [] };
  }
};

export const generateObjectVisual = async (description: string): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A realistic, high-quality photograph of this object: ${description}. Isolated on a neutral background, clear details, museum quality illustration.` }],
      },
    });

    for (const part of response.candidates?.[0].content.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error) {
    return undefined;
  }
};

export const analyzeContentForVisual = async (content: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Dựa trên đoạn văn sau, hãy trích xuất 1 câu mô tả hình ảnh mang tính biểu tượng, giàu cảm xúc và nghệ thuật nhất để làm ảnh bìa cho cuốn sách này. Câu mô tả phải bằng tiếng Anh để tối ưu cho công cụ tạo ảnh. Đoạn văn: "${content}"`,
    });
    return response.text || "A beautiful artistic book cover representation of abstract emotions";
  } catch (error) {
    console.error("Analyze Error:", error);
    return "A beautiful artistic book cover";
  }
};

export const generateCoverImage = async (prompt: string, style: string): Promise<string | undefined> => {
  try {
    const fullPrompt = `A high-quality book cover art. Concept: ${prompt}. Artistic style: ${style}. Center composition, beautiful lighting, vivid details, no text on image.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: fullPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4",
        },
      },
    });

    for (const part of response.candidates?.[0].content.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return undefined;
  }
};
