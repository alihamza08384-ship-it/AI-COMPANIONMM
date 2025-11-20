import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from '../types';

// We instantiate this inside the functions to ensure we pick up the latest key if it changes
const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const processImageResponse = (response: any): string => {
  if (!response.generatedImages || response.generatedImages.length === 0) {
    throw new Error("No image generated. This might be due to safety filters or high demand.");
  }
  const base64ImageBytes = response.generatedImages[0].image.imageBytes;
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

const processFlashImageResponse = (response: any): string => {
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) {
        throw new Error("No image content in response.");
    }
    
    for (const part of parts) {
        if (part.inlineData) {
            const base64ImageBytes = part.inlineData.data;
            return `data:image/png;base64,${base64ImageBytes}`;
        }
    }
    throw new Error("Model did not return an image.");
}

export const generateImageWithGemini = async (
  prompt: string,
  negativePrompt: string,
  aspectRatio: AspectRatio
): Promise<string> => {
  const ai = getAIClient();
    
  // Prepare the configuration
  const config: any = {
    numberOfImages: 1,
    outputMimeType: 'image/jpeg',
    aspectRatio: aspectRatio,
  };

  // Only add negativePrompt if it has content
  if (negativePrompt && negativePrompt.trim().length > 0) {
    config.negativePrompt = negativePrompt.trim();
  }

  try {
    // Attempt 1: Try imagen-4.0-generate-001 (High Quality)
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: config,
    });
    return processImageResponse(response);
  } catch (error: any) {
    // Check for 404 (Model not found) which implies the user might not have access to 4.0 yet
    const isNotFoundError = 
        error.message?.includes('404') || 
        error.message?.includes('not found') || 
        error.status === 404 ||
        (error.response && error.response.status === 404);

    if (isNotFoundError) {
      try {
        console.warn("Imagen 4.0 not found, falling back to Imagen 3.0");
        // Attempt 2: Fallback to imagen-3.0-generate-001
        const response = await ai.models.generateImages({
          model: 'imagen-3.0-generate-001',
          prompt: prompt,
          config: config,
        });
        return processImageResponse(response);
      } catch (fallbackError: any) {
          // If fallback fails, throw original error or handle fallback error
          throw handleGeminiError(fallbackError);
      }
    }

    throw handleGeminiError(error);
  }
};

export const editImageWithGemini = async (
    base64Image: string,
    prompt: string
): Promise<string> => {
    const ai = getAIClient();
    
    // Extract cleaner base64 and mime type
    const matches = base64Image.match(/^data:(.+);base64,(.+)$/);
    if (!matches) {
        throw new Error("Invalid image data.");
    }
    const mimeType = matches[1];
    const data = matches[2];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: data,
                            mimeType: mimeType
                        }
                    },
                    { text: prompt }
                ]
            },
            config: {
                responseModalities: [Modality.IMAGE],
            }
        });
        
        return processFlashImageResponse(response);
    } catch (error) {
        throw handleGeminiError(error);
    }
}

export const generateVideoWithGemini = async (
  prompt: string,
  aspectRatio: AspectRatio
): Promise<string> => {
  try {
    // Veo requires user to select their own API Key
    const win = window as any;
    if (win.aistudio && !await win.aistudio.hasSelectedApiKey()) {
      await win.aistudio.openSelectKey();
    }

    const ai = getAIClient();

    // Veo only supports 16:9 or 9:16. We map other ratios to the closest supported one.
    let videoRatio = '16:9';
    if (aspectRatio === '9:16' || aspectRatio === '3:4') {
      videoRatio = '9:16';
    }

    const generateVideo = async (modelName: string) => {
        return await ai.models.generateVideos({
            model: modelName,
            prompt: prompt,
            config: {
              numberOfVideos: 1,
              resolution: '720p', 
              aspectRatio: videoRatio as any,
            }
        });
    };

    let operation;
    try {
        operation = await generateVideo('veo-3.1-fast-generate-preview');
    } catch (e: any) {
        if (e.message?.includes('404') || e.message?.includes('not found')) {
             // Fallback to non-fast version if fast is missing
             operation = await generateVideo('veo-3.1-generate-preview');
        } else {
            throw e;
        }
    }

    // Polling loop
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) {
        throw new Error(operation.error.message || "Video generation failed.");
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!downloadLink) {
      throw new Error("No video URI returned from the model.");
    }

    // Fetch the video bytes
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    
    if (!videoResponse.ok) {
        const errorText = await videoResponse.text();
        if (errorText.includes("Requested entity was not found") && (window as any).aistudio) {
             throw new Error("API Key issue detected. Please try again to select a valid key.");
        }
        throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);

  } catch (error: any) {
    throw handleGeminiError(error);
  }
};

const handleGeminiError = (error: any): Error => {
    console.error("Gemini API Error:", error);
    
    let errorMessage = "Failed to generate content. Please try again.";
    
    if (error instanceof Error) {
      const msg = error.message.toLowerCase();
      
      if (msg.includes("safety") || msg.includes("blocked") || msg.includes("policy")) {
        errorMessage = "The prompt was blocked due to safety policies. Please modify your prompt and try again.";
      } else if (msg.includes("400")) {
        errorMessage = "The request was invalid. Please check your prompt for restricted content.";
      } else if (msg.includes("429")) {
        errorMessage = "Rate limit reached. Please wait a moment before trying again.";
      } else if (msg.includes("500") || msg.includes("503") || msg.includes("overloaded")) {
        errorMessage = "The AI service is currently experiencing high traffic. Please try again later.";
      } else if (msg.includes("key") || msg.includes("auth")) {
         errorMessage = "API Key authentication failed. Please ensure you have selected a valid key.";
      } else if (msg.includes("not found") || msg.includes("404")) {
          errorMessage = "The selected model is not available for your account/region. Please try a different configuration.";
      } else {
        errorMessage = error.message;
      }
    } else if (typeof error === 'string') {
        errorMessage = error;
    }
    
    return new Error(errorMessage);
};