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
import {
  chatMessageVariants,
  MOTION_DURATIONS,
  MOTION_EASE,
} from '../../utils/motionTokens';
import { AegisModal } from '../common/AegisModal';
import { AegisButton } from '../common/AegisButton';
import { AegisBadge } from '../common/AegisBadge';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  checklist?: string[];
}

interface AiIntelligencePreviewProps {
  onClose?: () => void;
}

export const AiIntelligencePreview: React.FC<AiIntelligencePreviewProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: 'AEGIS Emergency Decision Copilot ready (Local Rule-Assisted Preview). Ask about Prayagraj flood evacuation protocols, shelter go-bags, or multi-hazard field safety directives.',
      timestamp: 'LIVE',
      checklist: [
        'Keep 72-hour potable water reserve (4 liters per person per day)',
        'Elevate prescriptions, IDs, and power banks in waterproof pouches',
        'Verify route status on AEGIS Evacuation panel before crossing ghat corridors',
        'Use Emergency Helpline 1077 / 112 for swift-water extraction requests',
      ],
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'Prayagraj Ganga flood evacuation steps',
    'What goes in a 72-hour flood Go-Bag?',
    'Waterborne disease prevention after floods',
    'How to handle submerged electrical feeders',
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

    setTimeout(() => {
      let replyText = '';
      let replyChecklist: string[] | undefined = undefined;

      const q = query.toLowerCase();
      if (q.includes('flood') || q.includes('prayagraj') || q.includes('ganga')) {
        replyText =
          'For rising river levels in Prayagraj (Daraganj, Baghada, Phaphamau, Kareli), relocate proactively once water nears 84.5m. Avoid walking or driving through flowing water above 15–30 cm, and route toward KP Ground, Parade Camp, or Naini elevated hubs.';
        replyChecklist = [
          'Shut off main domestic electrical breakers before ground-floor ingress',
          'Move livestock, vehicles, and essential documents above the 86m contour',
          'Avoid Nagvasuki lower road and Gaughat underpass during backwater surge',
          'Log Citizen SOS request if elderly or mobility-impaired residents require boat pickup',
        ];
      } else if (q.includes('waterborne') || q.includes('disease') || q.includes('hygiene')) {
        replyText =
          'Post-inundation contamination poses acute cholera, typhoid, and leptospirosis risks. Boil or chlorinate all drinking water and isolate flood-soaked consumables immediately.';
        replyChecklist = [
          'Boil water vigorously for at least 1 minute or use chlorine tablets',
          'Keep ORS packets and broad-spectrum antiseptics accessible',
          'Avoid wading barefoot through stagnant sewage-mixed floodwaters',
        ];
      } else if (q.includes('electric') || q.includes('feeder') || q.includes('power')) {
        replyText =
          'Never touch wet switchgear or downed feeder poles. Maintain at least 10 meters clearance from submerged transformers and report sparking feeders through Citizen SOS.';
        replyChecklist = [
          'De-energize ground-floor circuit breakers before leaving premises',
          'Use battery lanterns instead of open flames near damaged gas lines',
          'Notify municipal power control when water reaches pole junction boxes',
        ];
      } else {
        replyText = `Preparedness guidance for "${query}": Maintain an out-of-sector family contact check-in, waterproofed identification documents, offline regional maps, and emergency medical supplies.`;
        replyChecklist = [
          'Pack 72-hour potable water, high-calorie dry rations, and ORS sachets',
          'Keep charged 20,000 mAh power banks and emergency whistle',
          'Verify nearest open shelter capacity in the AEGIS Evacuation module',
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
    }, 450);
  };

  const innerContent = (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <div className="lg:col-span-1 space-y-3">
        <div className="aegis-well p-4">
          <div className="eyebrow-label text-[#9AA9A2] mb-2.5 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-[#5ED29C]" />
            Quick Scenarios
          </div>
          <div className="space-y-2">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(prompt)}
                className="w-full text-left p-2.5 rounded-xl bg-[#0D1412] hover:bg-[#10251D] border border-white/10 hover:border-[#5ED29C]/45 text-xs font-medium text-[#F5F8F6]/85 hover:text-[#F5F8F6] transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="aegis-well p-4 text-xs">
          <div className="eyebrow-label text-[#5ED29C] mb-2.5 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Flood Field Rules
          </div>
          <ul className="space-y-2 text-[#9AA9A2] text-xs leading-relaxed">
            <li>1. Never drive or walk across moving floodwater of unknown depth.</li>
            <li>2. Relocate early before arterial approach ramps submerge.</li>
            <li>3. Keep physical emergency contacts and offline ward maps ready.</li>
          </ul>
        </div>
      </div>

      <div className="lg:col-span-3 flex flex-col h-[460px] aegis-well overflow-hidden">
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
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs ${
                    msg.sender === 'ai'
                      ? 'bg-[#5ED29C] text-[#070B0A]'
                      : 'bg-[#10201A] border border-white/15 text-[#F5F8F6]'
                  }`}
                >
                  {msg.sender === 'ai' ? (
                    <Bot className="w-4 h-4" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`p-4 rounded-2xl text-[13px] sm:text-sm leading-relaxed ${
                    msg.sender === 'ai'
                      ? 'bg-[#0D1412] border border-white/10 text-[#F5F8F6]'
                      : 'bg-[#10251D] border border-[#5ED29C]/35 text-[#F5F8F6]'
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.checklist && msg.checklist.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <span className="eyebrow-label text-[#5ED29C] mb-2 flex items-center gap-1.5">
                        <CheckSquare className="w-3.5 h-3.5" />
                        Recommended Action Checklist
                      </span>
                      <ul className="space-y-1.5 text-xs text-[#F5F8F6]/85">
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
                            <span className="text-[#5ED29C] mt-0.5">✓</span>
                            <span>{item}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <span className="block text-[10px] font-mono text-[#9AA9A2] mt-2 text-right tabular-nums">
                    {msg.timestamp}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div className="flex items-center gap-2.5 text-xs text-[#5ED29C] font-mono py-2">
              <span>Synthesizing preparedness directives...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3.5 border-t border-white/10 bg-[#0D1412] flex items-center gap-2.5">
          <input
            type="text"
            placeholder="Ask about flood evacuation routes, shelter prep, water safety..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="aegis-input flex-1 px-4 py-2.5"
          />
          <AegisButton
            variant="primary"
            size="md"
            onClick={() => handleSend()}
            disabled={!inputVal.trim() || isTyping}
            rightIcon={<Send className="w-3.5 h-3.5" />}
          >
            Ask
          </AegisButton>
        </div>
      </div>
    </div>
  );

  if (onClose) {
    return (
      <AegisModal
        title="Emergency Response & Evacuation Protocol Assistant"
        eyebrow="AEGIS Preparedness Copilot (Demo Engine)"
        icon={<BrainCircuit className="w-5 h-5 text-[#5ED29C]" />}
        badges={
          <AegisBadge tone="accent" dot>
            <Cpu className="w-3 h-3 inline mr-1" />
            Assistant Ready
          </AegisBadge>
        }
        onClose={onClose}
        maxWidthClass="max-w-5xl"
      >
        {innerContent}
      </AegisModal>
    );
  }

  return innerContent;
};
