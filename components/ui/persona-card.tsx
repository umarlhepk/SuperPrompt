import { testConnection } from '../../lib/portkey-client';

export function GenerateButton() {
  const { generatePersona, isGenerating } = usePersonas();
  
  const handleGenerateClick = async () => {
    try {
      // Test connection before generating
      console.log("Testing Portkey connection...");
      const isConnected = await testConnection();
      
      if (!isConnected) {
        console.error("Failed to connect to Portkey API. Check your credentials.");
        return;
      }
      
      // If connection successful, generate persona
      generatePersona();
    } catch (error) {
      console.error("Error during persona generation:", error);
    }
  };

  return (
    <Button 
      className="flex w-full items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white"
      disabled={isGenerating}
      onClick={handleGenerateClick}
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" />
          Generate New Persona
        </>
      )}
    </Button>
  );
} 