import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { MessageCircle, Send } from 'lucide-react';

export default function HealthAssistant() {
  const { user } = useAuth();
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/chat', {
        message: question,
        role: user?.role || 'patient',
      });
      setReply(res.data.reply);
    } catch {
      setReply('Could not reach AI Assistant. Make sure FastAPI is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const placeholder =
    user?.role === 'caregiver'
      ? "Ask about caring for Alzheimer's patients or handling appointments..."
      : "Ask an Alzheimer's-related question (e.g., MMSE, symptoms, brain health)...";

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <MessageCircle className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-slate-900">Educational AI Health Assistant</h2>
      </div>
      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
        >
          <Send className="w-4 h-4" /> {loading ? 'Thinking...' : 'Ask'}
        </button>
      </form>
      {reply && (
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 whitespace-pre-line">
          {reply}
        </div>
      )}
    </div>
  );
}
