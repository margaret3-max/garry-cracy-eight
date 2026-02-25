import React from 'react';
import { motion } from 'motion/react';
import { Card as CardType, Suit } from '../types';

interface CardProps {
  card?: CardType;
  isBack?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const SuitIcon = ({ suit }: { suit: Suit }) => {
  switch (suit) {
    case 'hearts': return <span className="text-red-500 text-2xl">♥</span>;
    case 'diamonds': return <span className="text-red-500 text-2xl">♦</span>;
    case 'clubs': return <span className="text-black text-2xl">♣</span>;
    case 'spades': return <span className="text-black text-2xl">♠</span>;
  }
};

export const Card: React.FC<CardProps> = ({ card, isBack, onClick, disabled, className }) => {
  if (isBack) {
    return (
      <motion.div
        layoutId={card?.id}
        className={`w-20 h-32 md:w-24 md:h-36 bg-indigo-800 rounded-lg border-2 border-white/20 shadow-lg flex items-center justify-center relative overflow-hidden ${className}`}
        whileHover={!disabled ? { y: -10 } : {}}
      >
        <div className="absolute inset-2 border border-white/10 rounded-md flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-white/20 rotate-45" />
        </div>
      </motion.div>
    );
  }

  if (!card) return null;

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

  return (
    <motion.div
      layoutId={card.id}
      onClick={!disabled ? onClick : undefined}
      className={`w-20 h-32 md:w-24 md:h-36 bg-white rounded-lg border-2 border-gray-200 shadow-lg flex flex-col p-2 cursor-pointer select-none relative ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : ''} ${className}`}
      whileHover={!disabled ? { y: -10, scale: 1.05 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div className={`text-lg font-bold leading-none ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
        {card.rank}
      </div>
      <div className="flex-1 flex items-center justify-center">
        <SuitIcon suit={card.suit} />
      </div>
      <div className={`text-lg font-bold leading-none self-end rotate-180 ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
        {card.rank}
      </div>
    </motion.div>
  );
};
