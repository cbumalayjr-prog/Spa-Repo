import { GoogleGenAI } from "@google/genai";
import { ServiceEntry } from "../types";

const getAIClient = () => {
  // Try to get API key from environment (Vite uses import.meta.env)
  const apiKey = (import.meta.env?.VITE_GEMINI_API_KEY as string) || 
                 (process.env?.GEMINI_API_KEY as string) ||
                 (process.env?.API_KEY as string);
  
  if (!apiKey || apiKey === 'undefined' || apiKey === 'your_api_key_here') {
    console.warn("GEMINI_API_KEY is not set. Gemini features will be disabled.");
    return null;
  }
  
  try {
    return new GoogleGenAI({ apiKey: apiKey.trim() });
  } catch (error) {
    console.error("Failed to initialize Gemini client:", error);
    return null;
  }
};

export const generateDailyInsight = async (entries: ServiceEntry[], context?: string): Promise<string> => {
  const ai = getAIClient();
  if (!ai) {
    return "⚠️ Gemini API key is not configured. Please set GEMINI_API_KEY in your .env file.";
  }

  if (entries.length === 0) {
    return "No data available for this specific criteria.";
  }

  // Calculate summary statistics
  const totalRevenue = entries.reduce((sum, e) => sum + e.amount, 0);
  const totalServices = entries.length;
  const avgRevenue = totalRevenue / totalServices;
  
  // Get top services and therapists
  const serviceCounts = entries.reduce((acc, e) => {
    acc[e.serviceType] = (acc[e.serviceType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const therapistRevenue = entries.reduce((acc, e) => {
    acc[e.therapist] = (acc[e.therapist] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const topService = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0];
  const topTherapist = Object.entries(therapistRevenue).sort((a, b) => b[1] - a[1])[0];

  // Simplify data to save tokens
  const simplifiedData = entries.slice(0, 50).map(e => ({
    date: e.date,
    service: e.serviceType,
    amount: e.amount,
    therapist: e.therapist
  }));

  const contextPrompt = context ? `Context: ${context}` : "Context: General Daily Analysis";
  
  const prompt = `
    Analyze the following spa service log data and provide a professional business report summary.
    
    ${contextPrompt}
    
    Summary Statistics:
    - Total Revenue: ₱${totalRevenue.toLocaleString()}
    - Total Services: ${totalServices}
    - Average Revenue per Service: ₱${avgRevenue.toFixed(2)}
    - Most Popular Service: ${topService?.[0]} (${topService?.[1]} bookings)
    - Top Performing Therapist: ${topTherapist?.[0]} (₱${topTherapist?.[1].toLocaleString()})
    
    Data Sample (${simplifiedData.length} of ${entries.length} entries):
    ${JSON.stringify(simplifiedData, null, 2)}
    
    Provide a concise business report (under 150 words) focusing on:
    1. Revenue performance and trends
    2. Service popularity and recommendations
    3. Therapist performance insights
    4. Operational recommendations
    
    Format as plain text, professional tone.
  `;

  try {
    // Use the models.generateContent method from @google/genai
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: prompt,
    });
    
    // Handle different response formats
    let text = '';
    if (typeof response.text === 'function') {
      text = response.text();
    } else if (typeof response.text === 'string') {
      text = response.text;
    } else if (response.response?.text) {
      text = typeof response.response.text === 'function' 
        ? response.response.text() 
        : response.response.text;
    }
    
    return text || "Could not generate insight. Please try again.";
  } catch (error: any) {
    console.error("Error generating insight:", error);
    
    // Fallback to manual summary if AI fails (hide error messages)
    const summary = `📊 Business Summary\n\n` +
           `Period: ${context || 'Current period'}\n\n` +
           `Revenue: ₱${totalRevenue.toLocaleString()} from ${totalServices} service${totalServices !== 1 ? 's' : ''}\n` +
           `Average: ₱${avgRevenue.toFixed(2)} per service\n\n` +
           `Top Service: ${topService?.[0]} (${topService?.[1]} booking${topService?.[1] !== 1 ? 's' : ''})\n` +
           `Top Therapist: ${topTherapist?.[0]} (₱${topTherapist?.[1].toLocaleString()})`;
    
    return summary;
  }
};
