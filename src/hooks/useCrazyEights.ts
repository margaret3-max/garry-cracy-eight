import { useState, useCallback, useEffect } from 'react';
import { Card, GameState, Suit, GameStatus } from '../types';
import { createDeck, isValidMove } from '../constants';

export const useCrazyEights = () => {
  const [state, setState] = useState<GameState>({
    deck: [],
    discardPile: [],
    playerHand: [],
    aiHand: [],
    currentSuit: null,
    turn: 'player',
    status: 'waiting',
    winner: null,
  });

  const startGame = useCallback(() => {
    const fullDeck = createDeck();
    const playerHand = fullDeck.splice(0, 8);
    const aiHand = fullDeck.splice(0, 8);
    
    // Ensure first discard is not an 8 for simplicity, or handle it
    let firstDiscard = fullDeck.pop()!;
    while (firstDiscard.rank === '8') {
      fullDeck.unshift(firstDiscard);
      firstDiscard = fullDeck.pop()!;
    }

    setState({
      deck: fullDeck,
      discardPile: [firstDiscard],
      playerHand,
      aiHand,
      currentSuit: null,
      turn: 'player',
      status: 'playing',
      winner: null,
    });
  }, []);

  const drawCard = useCallback((who: 'player' | 'ai') => {
    setState(prev => {
      if (prev.deck.length === 0) {
        // Skip turn if deck empty
        return { ...prev, turn: prev.turn === 'player' ? 'ai' : 'player' };
      }

      const newDeck = [...prev.deck];
      const drawnCard = newDeck.pop()!;
      
      const nextHand = who === 'player' ? [...prev.playerHand, drawnCard] : [...prev.aiHand, drawnCard];
      
      return {
        ...prev,
        deck: newDeck,
        [who === 'player' ? 'playerHand' : 'aiHand']: nextHand,
        // In Crazy Eights, usually drawing ends your turn if you can't play it, 
        // but some rules allow playing immediately. Let's stick to simple: draw ends turn.
        turn: prev.turn === 'player' ? 'ai' : 'player'
      };
    });
  }, []);

  const playCard = useCallback((cardId: string, who: 'player' | 'ai', selectedSuit?: Suit) => {
    setState(prev => {
      const hand = who === 'player' ? prev.playerHand : prev.aiHand;
      const card = hand.find(c => c.id === cardId);
      
      if (!card) return prev;

      const topCard = prev.discardPile[prev.discardPile.length - 1];
      if (!isValidMove(card, topCard, prev.currentSuit)) return prev;

      const newHand = hand.filter(c => c.id !== cardId);
      const newDiscardPile = [...prev.discardPile, card];
      
      let nextStatus: GameStatus = 'playing';
      let nextSuit: Suit | null = null;
      let nextTurn = prev.turn === 'player' ? 'ai' : 'player';

      if (card.rank === '8') {
        if (who === 'player' && !selectedSuit) {
          return {
            ...prev,
            status: 'suit_selection',
            // We don't change turn yet, we wait for suit selection
          };
        }
        nextSuit = selectedSuit || 'spades'; // AI logic or selected
      }

      if (newHand.length === 0) {
        return {
          ...prev,
          playerHand: who === 'player' ? [] : prev.playerHand,
          aiHand: who === 'ai' ? [] : prev.aiHand,
          discardPile: newDiscardPile,
          status: 'game_over',
          winner: who,
        };
      }

      return {
        ...prev,
        [who === 'player' ? 'playerHand' : 'aiHand']: newHand,
        discardPile: newDiscardPile,
        currentSuit: nextSuit,
        status: nextStatus,
        turn: nextTurn,
      };
    });
  }, []);

  const selectSuit = useCallback((suit: Suit) => {
    setState(prev => {
      // Find the 8 that was just played (it's at the top of discard)
      return {
        ...prev,
        currentSuit: suit,
        status: 'playing',
        turn: 'ai' // After player picks suit, it's AI's turn
      };
    });
  }, []);

  // AI Logic
  useEffect(() => {
    if (state.status === 'playing' && state.turn === 'ai') {
      const timer = setTimeout(() => {
        const topCard = state.discardPile[state.discardPile.length - 1];
        const playableCard = state.aiHand.find(c => isValidMove(c, topCard, state.currentSuit));

        if (playableCard) {
          if (playableCard.rank === '8') {
            // AI picks its most frequent suit
            const suits = state.aiHand.map(c => c.suit);
            const mostFrequentSuit = suits.sort((a,b) =>
                suits.filter(v => v===a).length - suits.filter(v => v===b).length
            ).pop() || 'spades';
            playCard(playableCard.id, 'ai', mostFrequentSuit as Suit);
          } else {
            playCard(playableCard.id, 'ai');
          }
        } else {
          drawCard('ai');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.status, state.turn, state.aiHand, state.discardPile, state.currentSuit, playCard, drawCard]);

  return {
    state,
    startGame,
    playCard,
    drawCard,
    selectSuit,
  };
};
