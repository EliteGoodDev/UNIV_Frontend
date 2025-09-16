import React from 'react';
import { ArrowLeft, Plus, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface FAQItem {
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    question: "What is Universe Solana?",
    answer: "Universe Solana is a revolutionary DeFi platform built on the Solana blockchain that allows users to create and manage their own cosmic ecosystem through planet ownership and evolution mechanics."
  },
  {
    question: "How do I get started?",
    answer: "To get started, you'll need a Solana wallet and some SOL. Connect your wallet, acquire $UNIV tokens, and create your first planet to begin your cosmic journey."
  },
  {
    question: "What are the benefits of owning planets?",
    answer: "Planet owners earn daily rewards in $UNIV tokens, can participate in the evolution mechanics to increase their earnings, and become part of an exclusive community of cosmic entrepreneurs."
  },
  {
    question: "How does planet evolution work?",
    answer: "Planets can be evolved through a compound mechanism. Each evolution increases the planet's level, unlocking higher rewards and new visual appearances."
  },
  {
    question: "What is the compound mechanism?",
    answer: "Compounding allows you to reinvest your earned rewards to evolve your planet. This increases your planet's level and future earning potential."
  },
  {
    question: "How are rewards calculated?",
    answer: "Rewards are calculated based on your planet's level and initial investment. Higher level planets earn more rewards, creating an incentive for long-term engagement."
  },
  {
    question: "Is there a limit to planet ownership?",
    answer: "Yes, each system can have a maximum of 10 planets. This limit ensures a balanced ecosystem and maintains the value of planet ownership."
  },
  {
    question: "What makes Universe Solana unique?",
    answer: "Universe Solana combines DeFi mechanics with an engaging cosmic theme, offering a unique blend of investment opportunities and gamified experiences on the Solana blockchain."
  }
];

const FAQ: React.FC = () => {
  const [openItems, setOpenItems] = React.useState<Set<number>>(new Set([0]));

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <div className="min-h-screen bg-[#1a0f0f] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <Link 
            to="/"
            className="text-orange-200 hover:text-orange-300 transition-colors"
          >
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-3xl font-bold text-orange-200 font-display">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-4">
          {faqItems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-lg overflow-hidden"
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <span className="text-orange-200 font-bold">{item.question}</span>
                <span className="text-orange-300 ml-4">
                  {openItems.has(index) ? (
                    <Minus size={20} />
                  ) : (
                    <Plus size={20} />
                  )}
                </span>
              </button>
              
              <AnimatePresence>
                {openItems.has(index) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-0 text-orange-200/70">
                      {item.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;