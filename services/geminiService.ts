import { GoogleGenAI, Type } from "@google/genai";
import { Project, AIRiskAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeProjectRisks = async (project: Project): Promise<AIRiskAnalysis> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      Actúa como un experto consultor en gestión de proyectos de transformación digital para empresas de servicios públicos (agua y saneamiento).
      Analiza el siguiente proyecto de "SEDA Ayacucho":
      
      Nombre: ${project.name}
      Descripción: ${project.description}
      Presupuesto: S/.${project.budget}
      Progreso: ${project.progress}%
      Estado Actual: ${project.status}
      Objetivo Estratégico (OTD): ${project.objective}
      Riesgos Identificados: ${project.risks.join(', ')}

      Proporciona un análisis estructurado del riesgo, un resumen ejecutivo y estrategias de mitigación adicionales.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: {
              type: Type.STRING,
              enum: ["Low", "Medium", "High"],
              description: "Nivel general de riesgo del proyecto basado en el estado y complejidad."
            },
            summary: {
              type: Type.STRING,
              description: "Un resumen ejecutivo conciso del estado y salud del proyecto (máx 50 palabras)."
            },
            mitigationStrategies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de 3 estrategias concretas para mitigar los riesgos o mejorar el proyecto."
            }
          },
          required: ["riskLevel", "summary", "mitigationStrategies"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIRiskAnalysis;
    }
    throw new Error("No response text from Gemini");

  } catch (error) {
    console.error("Error generating risk analysis:", error);
    return {
      riskLevel: "Medium",
      summary: "No se pudo generar el análisis de IA en este momento.",
      mitigationStrategies: ["Revisar conexión a internet", "Verificar clave API"]
    };
  }
};

export const chatWithProjectAssistant = async (history: string[], message: string, projectContext: Project): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";
    const systemInstruction = `
      Eres "SEDA Bot", un asistente de gestión de proyectos para SEDA Ayacucho.
      Estás discutiendo el proyecto: "${projectContext.name}".
      Contexto del proyecto:
      - Estado: ${projectContext.status}
      - Objetivo: ${projectContext.objective}
      - Presupuesto: S/.${projectContext.budget}
      - Avance: ${projectContext.progress}%
      
      Responde preguntas sobre el proyecto, sugiere KPIs basados en el OTD, redacta correos de actualización o propón soluciones a bloqueos.
      Sé profesional, conciso y orientado a soluciones.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: `Historial de chat:\n${history.join('\n')}\n\nUsuario: ${message}`,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "Lo siento, no pude procesar esa solicitud.";
  } catch (error) {
    console.error("Chat error:", error);
    return "Error al conectar con el asistente.";
  }
}