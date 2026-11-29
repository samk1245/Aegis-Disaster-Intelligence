import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BrainCircuit,
  Send,
  Terminal,
  CheckSquare,
  ShieldCheck,
  Bot,
  User,
  Cpu,
} from 'lucide-react';
import { chatMessageVariants, MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  checklist?: string[];
}

export const AiIntelligencePreview: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: 'Greetings. I am the AGEIS Disaster Intelligence Assistant powered by the Gemini Emergency Decision Engine. How can I assist with disaster preparedness, evacuation protocols, or risk mitigation today?',
      timestamp: '16:30',
      checklist: [
        'Water: 1 gallon per person per day for minimum 3 days',
        'Non-perishable food (3-day supply minimum)',
        'Battery-powered or hand-crank NOAA radio',
        'High-output LED flashlight and spare batteries',
        'First aid kit with tourniquets and sterile gauze',
        'Whistle to signal for emergency search and rescue teams',
      ],
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'How do I prepare for a Category 4 Cyclone?',
    'What should I pack in a 72-hour Go-Bag?',
    'Wildfire defensible space checklist',
    'Earthquake Drop, Cover & Hold On rules',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isTyping]);

  const handleSend = (textToSend?: string) => {
    const query = textToSend || inputVal;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputVal('');
    setIsTyping(true);

    // Simulate intelligent Gemini AI Response
    setTimeout(() => {
      let replyText = '';
      let replyChecklist: string[] | undefined = undefined;

      const q = query.toLowerCase();
      if (q.includes('cyclone') || q.includes('hurricane')) {
        replyText =
          'For Super Cyclones and hurricanes, immediate inland relocation is essential if within 15 km of coastal surges. Secure windows with storm shutters, turn off municipal gas and main circuit breakers, and store 5 gallons of drinking water per person.';
        replyChecklist = [
          'Board up or tape glass windows securely',
          'Anchor loose outdoor furniture, antennas, and sheet roofs',
          'Fully charge power banks, phones, and satellite devices',
          'Locate the nearest designated concrete shelter',
        ];
      } else if (q.includes('wildfire') || q.includes('fire')) {
        replyText =
          'During wildfire alerts, create a 30-foot defensible perimeter around structures by clearing dry brush, dead leaves, and pine needles. Keep N95/P100 respirators readily accessible for particulate smoke inhalation defense.';
        replyChecklist = [
          'Clear leaves and debris from rain gutters and roof valleys',
          'Shut all windows, doors, and fireplace dampers',
          'Back vehicle into driveway with emergency bag inside',
          'Wear 100% natural fiber clothing (cotton/wool), sturdy boots',
        ];
      } else if (q.includes('earthquake')) {
        replyText =
          'During seismic ground motion: DROP to hands and knees, take COVER under a sturdy table or desk, and HOLD ON until tremors cease. Never stand in doorways or run outside during active shaking.';
        replyChecklist = [
          'Drop, Cover, and Hold On beneath heavy furniture',
          'Stay away from glass windows, mirrors, and unanchored bookcases',
          'Shut off natural gas valve if smelling sulfur or hissing sounds',
          'Expect secondary aftershocks within 1 to 24 hours',
        ];
      } else {
        replyText = `Understood. Analyzing emergency recommendations for "${query}". Ensure your family has an agreed-upon out-of-area emergency contact number, digital copies of passports/IDs on an encrypted USB, and essential prescriptions pre-packaged.`;
        replyChecklist = [
          'Establish secondary reunion location outside the hazard zone',
          'Keep minimum $200 in small cash bills (ATMs fail during blackouts)',
          'Store 14-day supply of critical prescription medications',
          'Download offline regional topographic maps to mobile devices',
        ];
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        checklist: replyChecklist,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 850);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/40 to-[#0b101c] border border-indigo-800/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BrainCircuit className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400">
              DISASTER PREPAREDNESS INTELLIGENCE ASSISTANT
            </span>
          </div>
          <h2 className="text-lg font-bold text-white">
            AI Emergency Response & Family Safety Plan Assistant
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive AI guidance for disaster survival checklists, evacuation safety protocols, and personalized family preparedness.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-950/60 border border-indigo-800/40 text-indigo-300 font-mono text-xs">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span>GEMINI AI CORE READY</span>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Left Column: Quick Prompts & Checklists */}
        <div className="lg:col-span-1 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#0b101c] border border-slate-800">
            <div className="text-[11px] font-mono uppercase text-slate-400 font-bold mb-2 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              Quick Query Scenarios
            </div>
            <div className="space-y-1.5">
              {quickPrompts.map((prompt, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => handleSend(prompt)}
                  className="w-full text-left p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {prompt}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0b101c] border border-slate-800 text-xs">
            <div className="text-[11px] font-mono uppercase text-emerald-400 font-bold mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Universal Survival Rules
            </div>
            <ul className="space-y-2 text-slate-300 text-[11px]">
              <li className="flex items-start gap-1.5">
                <span className="text-cyan-400 font-bold">1.</span>
                <span>
                  Rule of 3s: 3 minutes without air, 3 days without water, 3 weeks without food.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-cyan-400 font-bold">2.</span>
                <span>
                  Never drive across flooded roads — 6 inches of moving water can knock you down, 12 inches can sweep away small cars.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-cyan-400 font-bold">3.</span>
                <span>
                  Charge phones, save offline maps, and write emergency contacts on physical paper.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Chat Window */}
        <div className="lg:col-span-3 flex flex-col h-[520px] rounded-xl bg-[#080d17] border border-slate-800 overflow-hidden shadow-xl">
          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  variants={chatMessageVariants}
                  initial="initial"
                  animate="animate"
                  className={`flex gap-3 max-w-2xl ${
                    msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs ${
                      msg.sender === 'ai'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-cyan-600 text-white'
                    }`}
                  >
                    {msg.sender === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div
                    className={`p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'ai'
                        ? 'bg-[#0e1628] border border-slate-800 text-slate-200'
                        : 'bg-cyan-950/60 border border-cyan-800/60 text-cyan-100'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {/* Checklist if provided */}
                    {msg.checklist && msg.checklist.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-800/80">
                        <span className="text-xs font-mono font-bold uppercase text-indigo-400 mb-2 flex items-center gap-1">
                          <CheckSquare className="w-3.5 h-3.5" />
                          AI Action Checklist:
                        </span>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {msg.checklist.map((item, idx) => (
                            <motion.li
                              key={idx}
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                delay: 0.04 + Math.min(idx * 0.03, 0.18),
                                duration: MOTION_DURATIONS.fast,
                                ease: MOTION_EASE.tactical,
                              }}
                              className="flex items-start gap-2"
                            >
                              <span className="text-emerald-400 mt-0.5">✓</span>
                              <span>{item}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <span className="block text-[10px] font-mono text-slate-500 mt-2 text-right tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.tactical }}
                  className="flex items-center gap-2.5 text-xs text-indigo-300 font-mono py-2"
                >
                  <div className="relative w-12 h-1 rounded-full bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ x: '-100%' }}
                      animate={{ x: '200%' }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-1/2 h-full bg-indigo-400 rounded-full"
                    />
                  </div>
                  <span>Synthesizing preparedness directives...</span>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-slate-800 bg-[#0b101c] flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask anything about disaster safety, evacuation plans, emergency supplies..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 px-3.5 py-2 rounded-lg bg-[#070c17] border border-slate-700 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSend()}
              disabled={!inputVal.trim() || isTyping}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-900/30"
            >
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};
