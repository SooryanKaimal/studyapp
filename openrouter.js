// Replace with your OpenRouter free API key
const OPENROUTER_API_KEY = "meta-llama/llama-3-8b-instruct"; 

export async function generateQuestions(subject, chapter) {
    const prompt = `
    You are an expert science teacher. Generate exactly 20 Multiple Choice Questions (MCQs) for the subject "${subject}" specifically focusing on the chapter "${chapter}".
    
    CRITICAL INSTRUCTIONS:
    1. Provide the output STRICTLY as a valid JSON array. Do not include markdown formatting like \`\`\`json. Just the raw array.
    2. Format each object exactly like this:
    {
      "q": "The question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0, // Integer index (0-3) of the correct option
      "explanation": "Short explanation of why the answer is correct."
    }
    3. Ensure there are exactly 20 items in the array. No more, no less.
    `;

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "mistralai/mistral-7b-instruct:free", // Reliable free model
                messages: [{ role: "user", content: prompt }]
            })
        });

        if (!response.ok) throw new Error("API Network error");
        
        const data = await response.json();
        let content = data.choices[0].message.content.trim();
        
        // Sanitize response in case AI included markdown backticks
        if (content.startsWith("```json")) content = content.substring(7);
        if (content.startsWith("```")) content = content.substring(3);
        if (content.endsWith("```")) content = content.substring(0, content.length - 3);

        const parsedQuestions = JSON.parse(content);
        
        if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
            throw new Error("Invalid format returned from AI.");
        }

        return parsedQuestions;

    } catch (error) {
        console.error("AI Generation Error:", error);
        throw new Error("Failed to generate questions. Please try again later.");
    }
}