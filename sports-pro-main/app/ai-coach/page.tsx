'use client';

import { useState, useEffect, useRef, FormEvent } from 'react';
import axios from 'axios';

// --- Types ---
interface UserDetails {
  height?: number;
  weight?: number;
  goals: string[];
  activityLevel: string;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

// --- Main Component ---
const AICoachPage = () => {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [formDetails, setFormDetails] = useState({
    height: '',
    weight: '',
    activityLevel: 'Moderately Active',
    goals: [] as string[],
  });

  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchUserDetails = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      // Ideally, you'd redirect to login here
      alert('Please log in to use the AI Coach.');
      return;
    }
    try {
      const res = await axios.get('http://localhost:5001/api/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data.data);
      // Pre-fill form with existing data if available
      setFormDetails({
          height: res.data.data.height || '',
          weight: res.data.data.weight || '',
          activityLevel: res.data.data.activityLevel || 'Moderately Active',
          goals: res.data.data.goals || [],
      });
    } catch (error) {
      console.error("Failed to fetch user details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleDetailsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const payload = {
          height: Number(formDetails.height),
          weight: Number(formDetails.weight),
          activityLevel: formDetails.activityLevel,
          goals: formDetails.goals,
      };
      const res = await axios.put('http://localhost:5001/api/users/details', payload, {
         headers: { Authorization: `Bearer ${token}` }
      });
      setUser(res.data.data); // Update state to show chat
      setMessages([{ sender: 'ai', text: 'Thanks for providing your details! How can I help you today?' }]);
    } catch (error) {
        console.error("Failed to update details", error);
        alert('Could not save details. Please try again.');
    }
  };

  const handleChatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isAiThinking) return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsAiThinking(true);

    try {
        const token = localStorage.getItem('token');
        const res = await axios.post('http://localhost:5001/api/coach/chat', { message: input }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const aiMessage: Message = { sender: 'ai', text: res.data.reply };
        setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
        const errorMessage: Message = { sender: 'ai', text: "Sorry, I'm having trouble connecting. Please try again later." };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsAiThinking(false);
    }
  };

  if (loading) {
    return <div className="text-center p-10 font-semibold text-gray-500">Loading Your AI Coach...</div>;
  }

  // If user details are not filled, show the form
  if (!user?.height || !user?.weight) {
    return (
        <div className="max-w-2xl mx-auto p-8 bg-white rounded-lg shadow-md mt-10">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">Welcome to Your AI Coach</h1>
            <p className="mb-6 text-gray-600">To give you the best personalized advice, please provide some details about yourself.</p>
            <form onSubmit={handleDetailsSubmit} className="space-y-4">
                <div>
                    <label className="block font-medium text-gray-700">Height (cm)</label>
                    <input type="number" value={formDetails.height} onChange={e => setFormDetails({...formDetails, height: e.target.value})} className="w-full p-2 border rounded-md" required/>
                </div>
                 <div>
                    <label className="block font-medium text-gray-700">Weight (kg)</label>
                    <input type="number" value={formDetails.weight} onChange={e => setFormDetails({...formDetails, weight: e.target.value})} className="w-full p-2 border rounded-md" required/>
                </div>
                <div>
                    <label className="block font-medium text-gray-700">Activity Level</label>
                    <select value={formDetails.activityLevel} onChange={e => setFormDetails({...formDetails, activityLevel: e.target.value})} className="w-full p-2 border rounded-md">
                        <option value="Sedentry">Sedentary (little or no exercise)</option>
                        <option value="Lightly Active">Lightly Active (light exercise/sports 1-3 days/week)</option>
                        <option value="Moderately Active">Moderately Active (moderate exercise/sports 3-5 days/week)</option>
                        <option value="Very Active">Very Active (hard exercise/sports 6-7 days a week)</option>
                        <option value="Extremely Active">Extremely Active (very hard exercise/sports & physical job)</option>
                    </select>
                </div>
                <button type="submit" className="w-full bg-teal-600 text-white p-3 rounded-md font-bold hover:bg-teal-700 transition-colors">Save & Start Coaching</button>
            </form>
        </div>
    );
  }

  // Otherwise, show the chat interface
  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-3xl mx-auto bg-white shadow-lg rounded-lg">
        <h1 className="text-2xl font-bold p-4 text-center border-b text-gray-800">AI Coach</h1>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-lg max-w-lg whitespace-pre-wrap ${msg.sender === 'user' ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                       {msg.text}
                    </div>
                </div>
            ))}
            {isAiThinking && 
                <div className="flex justify-start">
                    <div className="p-3 rounded-lg bg-gray-200 text-gray-500">
                        Coach is thinking...
                    </div>
                </div>
            }
            <div ref={chatEndRef} />
        </div>
        <form onSubmit={handleChatSubmit} className="p-4 border-t flex">
            <input type="text" value={input} onChange={e => setInput(e.target.value)} className="flex-1 p-2 border rounded-l-md focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="Ask your coach anything..."/>
            <button type="submit" className="bg-teal-600 text-white px-6 py-2 rounded-r-md font-bold hover:bg-teal-700 disabled:bg-teal-300" disabled={isAiThinking}>Send</button>
        </form>
    </div>
  );
};

export default AICoachPage;