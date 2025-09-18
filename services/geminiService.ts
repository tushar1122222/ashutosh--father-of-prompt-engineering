import { GoogleGenAI, Type } from "@google/genai";

const styleInstructionsMap: { [key: string]: string } = {
    'Photorealistic': `emphasizing hyper-realistic textures, lighting, and details to look like a high-resolution photograph.`,
    'Cinematic': `with dramatic lighting, wide-angle composition, and a moody, film-like quality.`,
    'Anime': `in a vibrant, Japanese anime/manga style, featuring characteristic cel-shading and expressive characters.`,
    'Fantasy': `set in a high-fantasy world, with magical elements, mythical creatures, and epic landscapes.`,
    'Abstract': `focusing on non-representational forms, colors, and textures to convey emotion or ideas.`,
    'Retro': `evoking a vintage feel, perhaps with faded colors, film grain, and design elements from the 1960s-80s.`,
    'Minimalist': `with a focus on simplicity, clean lines, negative space, and a limited color palette.`,
    'Cyberpunk': `in a neon-drenched, futuristic cityscape, featuring cybernetic enhancements and a gritty, dystopian atmosphere.`,
    'Steampunk': `characterized by Victorian-era aesthetics combined with steam-powered machinery, gears, and intricate brass details.`,
    'Gothic': `with a dark, mysterious, and romantic mood, featuring ornate architecture and dramatic shadows.`,
    'Surrealism': `in a dreamlike, bizarre, and illogical style, juxtaposing strange elements in an unnerving composition.`,
    'Vector': `as a clean, scalable vector graphic with sharp lines, flat colors, and distinct shapes.`,
    'Illustration': `in a stylized, illustrative manner, focusing on linework and artistic interpretation over realism.`,
    'Watercolor': `with the soft, translucent, and blended look of a watercolor painting, including visible brush strokes.`,
    'Silhouette': `where the subject is rendered as a solid black shape against a brightly lit background, focusing on outline and form.`,
    'Line Art': `created using only lines of varying weights and styles, without shading or color, emphasizing form and contour.`,
    'Mandala Art': `featuring intricate, symmetrical, and geometric patterns radiating from a central point.`,
    'Raster': `appearing as pixel-based art, perhaps with a retro 8-bit or 16-bit video game aesthetic.`,
    'Cartoon': `in a playful, exaggerated cartoon style with bold outlines, simplified features, and vibrant colors.`,
    'Technology': `with a modern, sleek, and high-tech feel, incorporating circuit boards, glowing data streams, and futuristic interfaces.`
};

const categoryInstructionsMap: { [key: string]: string } = {
    'Mascot Logo': `as a vibrant, scalable mascot logo, perfect for a brand. Emphasize clean lines, memorable character design, and a limited color palette.`,
    'Logo Design': `as a modern, versatile logo. Focus on concepts like minimalism, symbolism, and strong typography. The output should be suitable for various branding applications.`,
    'Character Design': `as a detailed character concept sheet. Describe the character's appearance, clothing, accessories, and expression. Include front, side, and back views if possible.`,
    'T-Shirt Design': `as a bold, graphic design suitable for printing on a t-shirt. Consider composition, color, and how it would look on apparel.`,
    'Sticker Design': `as a die-cut sticker design. It should have a clear, readable silhouette and bold colors that stand out.`,
    'Website Hero Image': `as a compelling, high-resolution hero image for a website. It should be wide-format (16:9), have a clear focal point, and space for text overlays.`,
    'Book Cover': `as an eye-catching book cover. It should convey the genre and mood of the story, with strong imagery and consideration for title placement.`,
    'Game Asset': `as a 2D or 3D game asset. Describe it with details relevant to game development, like texture, material, and perspective (e.g., isometric, top-down).`,
    'Architectural Visualization': `as a realistic architectural rendering. Focus on materials, lighting (interior and exterior), and the building's relationship with its environment.`,
    'Product Photography': `as a clean, professional product shot. It should be set in a studio environment with perfect lighting to highlight the product's features.`,
    'Food Photography': `as a delicious-looking food photograph. Emphasize textures, colors, and styling to make the food appear as appetizing as possible, often with a shallow depth of field.`,
};


export async function generatePromptsFromImage(
    apiKey: string, 
    base64Image: string, 
    mimeType: string, 
    count: number, 
    style: string,
    category: string,
    appendSentence: boolean,
    sentenceToAppend: string
): Promise<string[]> {
  if (!apiKey) {
    throw new Error("Gemini API key is not provided.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = 'gemini-2.5-flash';

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: mimeType,
    },
  };
  
  const categorySpecificInstruction = categoryInstructionsMap[category] || `for the general purpose category of '${category}'.`;
  const categoryInstruction = category !== 'Default'
    ? `\n- **Category Focus:** The prompts should be tailored for the specific use-case of a '${category}', ${categorySpecificInstruction}`
    : '';

  const styleSpecificInstruction = styleInstructionsMap[style] || `strictly adhering to a '${style}' artistic style.`;
  const styleInstruction = style !== 'Default' 
    ? `\n- **Artistic Style:** Each prompt must strictly follow a '${style}' aesthetic, ${styleSpecificInstruction}` 
    : '';

  const appendInstruction = appendSentence && sentenceToAppend.trim() !== '' 
    ? `\n- **Mandatory Suffix:** You MUST append the following text to the very end of EVERY prompt, without any modifications: "${sentenceToAppend.trim()}"`
    : '';

  const textPart = {
    text: `You are an expert prompt engineer for advanced text-to-image AI models. Analyze this image and generate exactly ${count} distinct, long, and highly descriptive prompts that could be used to recreate or expand upon this image. 
    
    For each prompt, focus on:
    - **Subject & Composition:** Describe the main subjects, their placement, and the overall scene composition.
    - **Atmosphere & Mood:** Capture the feeling, tone, and emotional quality of the image.
    - **Lighting:** Detail the type of light (e.g., golden hour, soft studio light, neon glow), its direction, and how it interacts with the scene.
    - **Color Palette:** Describe the dominant colors and their harmony or contrast.${categoryInstruction}${styleInstruction}${appendInstruction}
    - **Details:** Mention specific, intricate details to enhance the richness of the generated image.

    Return the prompts as a JSON array of strings.`
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A single, detailed text-to-image prompt.",
          },
        },
      },
    });

    const jsonText = response.text.trim();
    const prompts = JSON.parse(jsonText);
    
    if (!Array.isArray(prompts) || !prompts.every(p => typeof p === 'string')) {
        throw new Error("API returned an invalid data format.");
    }

    return prompts;
  } catch (error) {
    console.error("Error generating prompts:", error);
     if (error instanceof Error) {
      if (error.message.includes("API key not valid") || error.message.includes("API key is invalid")) {
        throw new Error("API key not valid. Please check your key and try again.");
      }
      if (error.message.includes("finishReason: SAFETY") || error.message.includes("blocked for safety reasons")) {
        throw new Error("The request was blocked for safety reasons. Please try a different image.");
      }
      if (error.message.toLowerCase().includes('network request failed') || error.message.includes('403') || error.message.includes('cors')) {
          throw new Error("A network error occurred. Your API key might have domain restrictions. Please ensure your website URL (e.g., ashutosh-prompt-app.netlify.app) is allowed in your Google Cloud API key settings.");
      }
    }
    throw new Error("Failed to generate prompts. The API may be temporarily unavailable or there could be a network issue.");
  }
}

export async function findWinningPrompt(apiKey: string, allPrompts: string[]): Promise<string> {
  if (!apiKey) {
    throw new Error("Gemini API key is not provided.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const textPart = {
    text: `You are an expert judge of AI image prompts. From the following JSON array of prompts, select the single BEST one. The best prompt is the one that is most descriptive, creative, and likely to generate a visually stunning and detailed image.
    
    Your task is to return ONLY the text of the winning prompt. Do not add any extra formatting, explanation, or quotation marks around the string. Just return the prompt itself.

    Prompts:
    ${JSON.stringify(allPrompts, null, 2)}
    `
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [textPart] },
    });
    
    const winner = response.text.trim();

    // Validate that the model returned one of the original prompts
    if (allPrompts.map(p => p.trim()).includes(winner)) {
        return winner;
    }
    
    console.warn("Model returned a prompt not in the original list. Searching for closest match.");
    // Fallback: if model adds quotes or tiny variations, find the original prompt that is most similar
    const closestMatch = allPrompts.find(p => p.includes(winner) || winner.includes(p));
    if (closestMatch) {
      return closestMatch;
    }

    // If no good match, return the first prompt as a safe fallback
    console.error("Could not find a matching winning prompt. Returning the first prompt.");
    return allPrompts[0];

  } catch (error) {
     console.error("Error finding winning prompt:", error);
     if (error instanceof Error && error.message.includes("API key not valid")) {
        throw new Error("API key not valid. Please check your key and try again.");
      }
     throw new Error("Failed to determine the winning prompt due to an API error.");
  }
}

export async function simplifyPrompt(apiKey: string, promptToSimplify: string): Promise<string> {
    if (!apiKey) {
        throw new Error("Gemini API key is not provided.");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    const textPart = {
        text: `You are an expert prompt editor. Your task is to simplify the following detailed text-to-image prompt. 
        Make it more concise by removing descriptive but non-essential details, while preserving the core subject, action, and style.
        The goal is a shorter, more direct prompt.
        Return ONLY the simplified prompt text. Do not include any explanation, preamble, or quotation marks.

        Original Prompt: "${promptToSimplify}"
        
        Simplified Prompt:`
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [textPart] },
        });

        return response.text.trim();
    } catch (error) {
        console.error("Error simplifying prompt:", error);
        if (error instanceof Error && (error.message.includes("API key not valid") || error.message.includes("API key is invalid"))) {
            throw new Error("API key not valid. Please check your key.");
        }
        if (error instanceof Error && error.message.includes("finishReason: SAFETY")) {
            throw new Error("The simplification request was blocked for safety reasons.");
        }
        throw new Error("Failed to simplify the prompt due to an API error.");
    }
}