
import React, { useState, useCallback } from 'react';
import { Send, Loader2, Mic, MicOff } from 'lucide-react';

interface EventInputProps {
  onAdd: (text: string) => Promise<void>;
  placeholder?: string;
}

const EventInput: React.FC<EventInputProps> = ({ onAdd, placeholder }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = async (textToSubmit?: string) => {
    const finalInput = textToSubmit || input;
    if (!finalInput.trim() || isLoading) return;

    setIsLoading(true);
    await onAdd(finalInput);
    setInput('');
    setIsLoading(false);
  };

  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSubmit(transcript);
    };

    recognition.start();
  }, [input, isLoading, onAdd]);

  return (
    <div className="relative group">
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? "Listening..." : (placeholder || "e.g., 'Team meeting next Tuesday at 3pm'")}
          className={`w-full h-32 p-4 bg-gray-50 border rounded-xl outline-none transition-all resize-none text-gray-800 placeholder:text-gray-400 ${
            isListening ? 'border-red-500 ring-2 ring-red-100' : 'border-gray-200 focus:ring-2 focus:ring-indigo-500'
          }`}
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={startListening}
            className={`p-2 rounded-lg transition-all ${
              isListening ? 'bg-red-500 text-white animate-pulse-mic' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button
            type="submit"
            disabled={!input.trim() || isLoading || isListening}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isLoading ? 'Thinking...' : 'Analyze'}
          </button>
        </div>
      </form>
      {isListening && (
        <div className="absolute top-2 right-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Recording</span>
        </div>
      )}
    </div>
  );
};

export default EventInput;
