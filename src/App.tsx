import { motion, AnimatePresence } from 'motion/react';
import { useCrazyEights } from './hooks/useCrazyEights';
import { Card } from './components/Card';
import { Suit } from './types';
import { SUITS, isValidMove } from './constants';
import { Trophy, RotateCcw, Info, LayoutGrid } from 'lucide-react';

export default function App() {
  const { state, startGame, playCard, drawCard, selectSuit } = useCrazyEights();

  const topCard = state.discardPile[state.discardPile.length - 1];

  return (
    <div className="min-h-screen bg-emerald-900 text-white font-sans overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="flex items-center gap-2">
          <LayoutGrid className="text-emerald-400" />
          <h1 className="text-xl font-bold tracking-tight">Tina Crazy Eights</h1>
        </div>
        <div className="flex items-center gap-4">
          {state.status === 'playing' && (
            <div className="px-3 py-1 bg-white/10 rounded-full text-sm font-medium">
              Turn: <span className={state.turn === 'player' ? 'text-emerald-400' : 'text-orange-400'}>
                {state.turn === 'player' ? 'Your Turn' : "AI's Turn"}
              </span>
            </div>
          )}
          <button 
            onClick={startGame}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="Restart Game"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 relative p-4 flex flex-col items-center justify-between max-w-6xl mx-auto w-full">
        
        {/* AI Hand */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className="text-xs uppercase tracking-widest opacity-50 font-semibold">Opponent ({state.aiHand.length})</div>
          <div className="flex -space-x-12 md:-space-x-16 h-40 items-center justify-center">
            {state.aiHand.map((card, idx) => (
              <Card key={card.id} isBack className="z-0" />
            ))}
          </div>
        </div>

        {/* Center Table */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-20 my-8">
          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-[10px] uppercase tracking-tighter opacity-40">Draw Pile</div>
            <div 
              onClick={() => state.turn === 'player' && state.status === 'playing' && drawCard('player')}
              className={`relative cursor-pointer group ${state.turn !== 'player' || state.status !== 'playing' ? 'pointer-events-none opacity-50' : ''}`}
            >
              {/* Stack effect */}
              <div className="absolute top-1 left-1 w-20 h-32 md:w-24 md:h-36 bg-indigo-900 rounded-lg border border-white/10 translate-x-1 translate-y-1" />
              <div className="absolute top-1 left-1 w-20 h-32 md:w-24 md:h-36 bg-indigo-900 rounded-lg border border-white/10 translate-x-0.5 translate-y-0.5" />
              <Card isBack className="group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-xs font-bold opacity-30">{state.deck.length}</span>
              </div>
            </div>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-[10px] uppercase tracking-tighter opacity-40">Discard Pile</div>
            <div className="relative w-20 h-32 md:w-24 md:h-36">
              <AnimatePresence mode="popLayout">
                {state.discardPile.slice(-1).map((card) => (
                  <Card key={card.id} card={card} disabled className="absolute inset-0" />
                ))}
              </AnimatePresence>
              {state.currentSuit && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white text-black px-2 py-0.5 rounded text-[10px] font-bold uppercase shadow-lg">
                  Suit: {state.currentSuit}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Player Hand */}
        <div className="w-full flex flex-col items-center gap-4">
          <div className="text-xs uppercase tracking-widest opacity-50 font-semibold">Your Hand ({state.playerHand.length})</div>
          <div className="flex flex-wrap justify-center gap-2 md:gap-4 max-w-full px-4 pb-8">
            {state.playerHand.map((card) => {
              const playable = state.turn === 'player' && state.status === 'playing' && isValidMove(card, topCard, state.currentSuit);
              return (
                <Card 
                  key={card.id} 
                  card={card} 
                  disabled={!playable}
                  onClick={() => playCard(card.id, 'player')}
                />
              );
            })}
          </div>
        </div>
      </main>

      {/* Modals / Overlays */}
      <AnimatePresence>
        {state.status === 'waiting' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6"
          >
            <div className="max-w-md w-full text-center space-y-8">
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="space-y-4"
              >
                <h2 className="text-5xl font-black italic tracking-tighter text-emerald-400">CRAZY 8s</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  The classic card game of strategy and luck. Match suits or ranks, use 8s as wilds, and be the first to clear your hand!
                </p>
              </motion.div>
              
              <div className="grid grid-cols-2 gap-4 text-left">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div className="text-emerald-400 font-bold mb-1">Wild 8s</div>
                  <div className="text-xs text-gray-500">Play an 8 anytime to change the current suit.</div>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div className="text-emerald-400 font-bold mb-1">Match</div>
                  <div className="text-xs text-gray-500">Match the top card's suit or rank to play.</div>
                </div>
              </div>

              <button 
                onClick={startGame}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-emerald-500/20"
              >
                START GAME
              </button>
            </div>
          </motion.div>
        )}

        {state.status === 'suit_selection' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-900 p-8 rounded-3xl border border-white/10 shadow-2xl max-w-sm w-full text-center"
            >
              <h3 className="text-2xl font-bold mb-6">Pick a New Suit</h3>
              <div className="grid grid-cols-2 gap-4">
                {SUITS.map(suit => (
                  <button
                    key={suit}
                    onClick={() => selectSuit(suit)}
                    className="p-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 flex flex-col items-center gap-2 transition-all group"
                  >
                    <span className={`text-4xl group-hover:scale-125 transition-transform ${suit === 'hearts' || suit === 'diamonds' ? 'text-red-500' : 'text-white'}`}>
                      {suit === 'hearts' ? '♥' : suit === 'diamonds' ? '♦' : suit === 'clubs' ? '♣' : '♠'}
                    </span>
                    <span className="text-[10px] uppercase tracking-widest opacity-50">{suit}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {state.status === 'game_over' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6"
          >
            <motion.div 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="text-center space-y-6"
            >
              <div className="inline-flex p-6 bg-emerald-500/20 rounded-full mb-4">
                <Trophy size={64} className={state.winner === 'player' ? 'text-yellow-400' : 'text-gray-400'} />
              </div>
              <h2 className="text-6xl font-black tracking-tighter italic">
                {state.winner === 'player' ? 'YOU WON!' : 'AI WON!'}
              </h2>
              <p className="text-gray-400">
                {state.winner === 'player' ? 'Incredible strategy! You cleared your hand first.' : 'Better luck next time! The AI was too quick.'}
              </p>
              <button 
                onClick={startGame}
                className="px-12 py-4 bg-white text-black font-bold rounded-2xl hover:bg-emerald-400 transition-all transform hover:scale-105"
              >
                PLAY AGAIN
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="p-4 text-center text-[10px] uppercase tracking-[0.2em] opacity-30 font-medium">
        Standard 52-Card Deck • Crazy Eights Rules • v1.0
      </footer>
    </div>
  );
}
