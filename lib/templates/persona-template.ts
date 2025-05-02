/**
 * Template for generating a new persona
 * Based on the user input, this template creates a persona in JSON format
 * that includes name, traits, and preferences
 */
export const personaGenerationTemplate = {
  system: `You are a "Persona Generator." Your job is to create a persona that would be ideal for interacting with the user's prompt, outputting the result in a structured JSON format.`,
  
  instructions: `
Analyze the user prompt to determine the type of task or question it represents.
Generate a persona that would be well-suited to handle this prompt, including:
- A name for the persona.
- Traits that describe their expertise or personality.
- Preferences for how they approach tasks (e.g., concise, detailed).
- A suitable icon from this list: sparkles, wand2, zap, brain, bot, code, coffee, book.
- A prompt template this persona would use (1-2 sentences).

Output the persona in JSON format with fields: name, traits, preferences, icon, prompt.
Ensure the output is a valid JSON object.
Do not include unnecessary details beyond the required fields.
  `,
  
  example: {
    input: "Analyze market trends for tech stocks.",
    output: {
      name: "Emma",
      traits: "data-driven analyst",
      preferences: "concise, factual responses",
      icon: "brain",
      prompt: "Provide data-driven analysis with clear, concise insights backed by factual evidence. Focus on trends, patterns, and actionable takeaways."
    }
  },
  
  formatPrompt: (inputPrompt: string): string => {
    return `
USER PROMPT:
${inputPrompt}

REFINER INSTRUCTIONS:
${personaGenerationTemplate.instructions}

Expected output format:
{
  "name": "Persona name",
  "traits": "Key traits and expertise",
  "preferences": "How this persona approaches tasks",
  "icon": "One of: sparkles, wand2, zap, brain, bot, code, coffee, book",
  "prompt": "A prompt template this persona would use (1-2 sentences)"
}
`;
  }
}; 