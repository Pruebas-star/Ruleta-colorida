import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

// Singleton instance of the GoogleGenAI client
let ai: GoogleGenAI | null = null;

/**
 * Fetches the API key from a Netlify serverless function.
 * This is the recommended way to securely handle API keys on static sites.
 */
const getApiKey = async (): Promise<string> => {
  try {
    // This path is automatically handled by Netlify's routing
    const response = await fetch('/.netlify/functions/apiKey');
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Error fetching API key' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    if (!data.apiKey) {
      throw new Error("API key not found in server response.");
    }
    return data.apiKey;
  } catch (error) {
    console.error("Error fetching API key:", error);
    throw new Error("No se pudo obtener la clave API. Asegúrate de que la aplicación esté desplegada en Netlify y que la variable de entorno API_KEY esté configurada.");
  }
};


/**
 * Initializes the GoogleGenAI client.
 * Fetches the API key if the client has not been initialized yet.
 */
const initializeGenAI = async (): Promise<GoogleGenAI> => {
  if (ai) {
    return ai;
  }

  const apiKey = await getApiKey();
  ai = new GoogleGenAI({ apiKey });
  return ai;
};


const questionSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: "Una pregunta sobre el tema histórico."
      },
      answer: {
        type: Type.STRING,
        description: "La respuesta correcta a la pregunta."
      },
    },
    required: ["question", "answer"],
  },
};

export const generateQuestions = async (topic: string): Promise<Question[]> => {
  try {
    const genAI = await initializeGenAI();
    const prompt = `Genera exactamente 10 preguntas diversas para una clase de historia de secundaria sobre el tema: "${topic}". Proporciona una respuesta concisa y correcta para cada pregunta. Las preguntas deben cubrir diferentes aspectos del tema, como personajes clave, fechas, eventos y consecuencias.`;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);
    
    if (Array.isArray(parsedData) && parsedData.length > 0) {
      return parsedData;
    } else {
      throw new Error("Los datos generados no están en el formato esperado.");
    }

  } catch (error) {
    console.error("Error al generar preguntas:", error);
    // Propagate the specific API key error message
    if (error instanceof Error && error.message.includes("API")) {
        throw error;
    }
    // Provide a general error for other cases
    throw new Error("No se pudieron generar las preguntas. Por favor, revisa el tema o inténtalo de nuevo.");
  }
};
