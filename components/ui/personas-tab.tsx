import { useState } from "react";
import { Switch } from "./switch";
import { Textarea } from "./textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const savedPersonas = [
  {
    id: "1",
    name: "Professional Developer",
    prompt:
      "I want you to act as a professional developer with 10 years of experience...",
  },
  {
    id: "2",
    name: "Technical Writer",
    prompt: "Act as a technical writer who specializes in...",
  },
  {
    id: "3",
    name: "UI/UX Expert",
    prompt: "Take on the role of a senior UI/UX designer...",
  },
];

export function PersonasTab() {
  const [autoDetect, setAutoDetect] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState("");
  const [prompt, setPrompt] = useState("");

  const handlePersonaChange = (value: string) => {
    setSelectedPersona(value);
    const persona = savedPersonas.find((p) => p.id === value);
    if (persona) {
      setPrompt(persona.prompt);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Personas Management</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Auto-Detect</span>
          <Switch
            checked={autoDetect}
            onCheckedChange={setAutoDetect}
            className="data-[state=checked]:bg-purple-600"
          />
        </div>
      </div>

      {/* Saved Personas Dropdown */}
      <Select value={selectedPersona} onValueChange={handlePersonaChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select a saved persona" />
        </SelectTrigger>
        <SelectContent>
          {savedPersonas.map((persona) => (
            <SelectItem
              key={persona.id}
              value={persona.id}
              className="cursor-pointer"
            >
              {persona.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Prompt Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Persona Prompt</label>
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="I want you to act as a professional developer with 10 years of experience..."
          className="resize-none min-h-[120px]"
        />

        <p className="text-xs text-muted-foreground">
          Describe how you want the AI to behave and what expertise it should
          emulate.
        </p>
      </div>
    </div>
  );
}
