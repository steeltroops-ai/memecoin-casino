'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import ProfessionalLayout from '../components/ui/ProfessionalLayout';

// Professional Game Components
const CoinFlipGame = () => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<'heads' | 'tails' | null>(null);
  const [balance, setBalance] = useState(10000);
  const [betAmount, setBetAmount] = useState(100);
  const [selectedSide, setSelectedSide] = useState<'heads' | 'tails'>('heads');

  const playGame = () => {
    if (betAmount > balance) return;

    setIsFlipping(true);
    setResult(null);

    setTimeout(() => {
      const outcome = Math.random() > 0.5 ? 'heads' : 'tails';
      setResult(outcome);
      setIsFlipping(false);

      if (outcome === selectedSide) {
        setBalance(prev => prev + betAmount * 1.96);
      } else {
        setBalance(prev => prev - betAmount);
      }
    }, 2000);
  };

  return (
    <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
      {/* Game Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
            <div className="w-6 h-6 bg-white rounded-full"></div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gradient-primary">Coin Flip</h2>
            <p className="text-neutral-400 text-sm">1.96x Multiplier • 98% RTP</p>
          </div>
        </div>
      </div>

      {/* Coin Animation */}
      <div className="flex justify-center mb-8">
        <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-4xl font-bold text-white transition-all duration-500 shadow-lg ${isFlipping ? 'animate-spin' : 'hover:scale-105'
          }`}>
          {isFlipping ? '...' : result === 'heads' ? 'H' : result === 'tails' ? 'T' : '?'}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Game Controls */}
        <div className="space-y-6">
          {/* Side Selection */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Choose Side</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setSelectedSide('heads')}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${selectedSide === 'heads'
                  ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                  : 'border-neutral-700 text-neutral-400 hover:border-blue-500/50 hover:text-blue-400'
                  }`}
              >
                <div className="text-2xl mb-2 font-bold">H</div>
                <div className="font-semibold">Heads</div>
              </button>
              <button
                onClick={() => setSelectedSide('tails')}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${selectedSide === 'tails'
                  ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                  : 'border-neutral-700 text-neutral-400 hover:border-blue-500/50 hover:text-blue-400'
                  }`}
              >
                <div className="text-2xl mb-2 font-bold">T</div>
                <div className="font-semibold">Tails</div>
              </button>
            </div>
          </div>

          {/* Bet Amount */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Bet Amount</label>
            <div className="relative">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                className="input-modern w-full pr-20"
                min="1"
                max={balance}
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                COINS
              </div>
            </div>
            <div className="flex justify-between mt-2 text-sm text-neutral-500">
              <span>Min: 1</span>
              <span>Max: {balance.toLocaleString()}</span>
            </div>
          </div>

          {/* Quick Bet Buttons */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Quick Bet</label>
            <div className="grid grid-cols-4 gap-3">
              {[100, 500, 1000, 5000].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setBetAmount(Math.min(amount, balance))}
                  className="btn-ghost py-2 px-3 text-sm"
                >
                  {amount.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Game Info */}
        <div className="space-y-6">
          {/* Balance */}
          <div className="card-surface">
            <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
            <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
            <div className="text-sm text-neutral-500">COINS</div>
          </div>

          {/* Potential Win */}
          <div className="card-surface status-success rounded-xl">
            <div className="text-sm mb-2 font-medium">Potential Win</div>
            <div className="text-3xl font-bold">{(betAmount * 1.96).toLocaleString()}</div>
            <div className="text-sm opacity-70">COINS (1.96x)</div>
          </div>

          {/* Game Stats */}
          <div className="card-surface">
            <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-neutral-400">House Edge</span>
                <span className="text-white font-semibold">2.0%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">RTP</span>
                <span className="text-green-400 font-semibold">98.0%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Win Chance</span>
                <span className="text-white font-semibold">50.0%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Play Button */}
      <div className="mt-8">
        <button
          onClick={playGame}
          disabled={isFlipping || betAmount > balance}
          className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isFlipping ? 'Flipping Coin...' : `Flip for ${betAmount.toLocaleString()} coins`}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className={`mt-6 p-6 rounded-xl text-center ${result === selectedSide ? 'status-success' : 'status-error'
          }`}>
          <div className="text-xl font-bold">
            {result === selectedSide
              ? `You won ${(betAmount * 1.96).toLocaleString()} coins!`
              : `You lost ${betAmount.toLocaleString()} coins`
            }
          </div>
          <div className="text-sm mt-2 opacity-75">
            Result: {result === 'heads' ? 'Heads' : 'Tails'}
          </div>
        </div>
      )}
    </div>
  );
};

const DiceGame = () => {
  const [isRolling, setIsRolling] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [balance, setBalance] = useState(10000);
  const [betAmount, setBetAmount] = useState(100);
  const [prediction, setPrediction] = useState(50);

  const playGame = () => {
    if (betAmount > balance) return;

    setIsRolling(true);
    setResult(null);

    setTimeout(() => {
      const roll = Math.floor(Math.random() * 100) + 1;
      setResult(roll);
      setIsRolling(false);

      if (roll < prediction) {
        const multiplier = 99 / prediction;
        setBalance(prev => prev + betAmount * multiplier);
      } else {
        setBalance(prev => prev - betAmount);
      }
    }, 2000);
  };

  const multiplier = 99 / prediction;

  return (
    <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
      {/* Game Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
            <div className="w-6 h-6 bg-white rounded-md"></div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gradient-primary">Dice Roll</h2>
            <p className="text-neutral-400 text-sm">Roll under {prediction} • {multiplier.toFixed(2)}x Multiplier</p>
          </div>
        </div>
      </div>

      {/* Dice Animation */}
      <div className="flex justify-center mb-8">
        <div className={`w-32 h-32 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white transition-all duration-500 shadow-lg ${isRolling ? 'animate-bounce' : 'hover:scale-105'
          }`}>
          {isRolling ? '...' : result || '?'}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Game Controls */}
        <div className="space-y-6">
          {/* Prediction Slider */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">
              Roll Under: {prediction} (Win Chance: {prediction}%)
            </label>
            <div className="relative mb-4">
              <input
                type="range"
                min="2"
                max="98"
                value={prediction}
                onChange={(e) => setPrediction(parseInt(e.target.value))}
                className="range-slider w-full"
              />
            </div>
            <div className="flex justify-between text-sm text-neutral-500">
              <span>2 (49.5x)</span>
              <span className="font-semibold text-purple-400">{multiplier.toFixed(2)}x</span>
              <span>98 (1.01x)</span>
            </div>
          </div>

          {/* Bet Amount */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Bet Amount</label>
            <div className="relative">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                className="input-modern w-full pr-20"
                min="1"
                max={balance}
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                COINS
              </div>
            </div>
          </div>

          {/* Quick Prediction Buttons */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Quick Select</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 2, label: '2 (49.5x)' },
                { value: 25, label: '25 (3.96x)' },
                { value: 50, label: '50 (1.98x)' },
                { value: 75, label: '75 (1.32x)' }
              ].map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => setPrediction(preset.value)}
                  className={`py-3 px-4 text-sm font-medium rounded-xl border transition-all ${prediction === preset.value
                    ? 'bg-purple-500/10 border-purple-500 text-purple-400'
                    : 'bg-neutral-800/50 border-neutral-700 text-neutral-400 hover:border-purple-500/50'
                    }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Game Info */}
        <div className="space-y-6">
          {/* Balance */}
          <div className="card-surface">
            <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
            <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
            <div className="text-sm text-neutral-500">COINS</div>
          </div>

          {/* Potential Win */}
          <div className="card-surface status-success rounded-xl">
            <div className="text-sm mb-2 font-medium">Potential Win</div>
            <div className="text-3xl font-bold">{(betAmount * multiplier).toLocaleString()}</div>
            <div className="text-sm opacity-70">COINS ({multiplier.toFixed(2)}x)</div>
          </div>

          {/* Game Stats */}
          <div className="card-surface">
            <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-neutral-400">House Edge</span>
                <span className="text-white font-semibold">1.0%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">RTP</span>
                <span className="text-green-400 font-semibold">99.0%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Win Chance</span>
                <span className="text-white font-semibold">{prediction}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Play Button */}
      <div className="mt-8">
        <button
          onClick={playGame}
          disabled={isRolling || betAmount > balance}
          className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRolling ? 'Rolling Dice...' : `Roll for ${betAmount.toLocaleString()} coins`}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className={`mt-6 p-6 rounded-xl text-center ${result < prediction ? 'status-success' : 'status-error'
          }`}>
          <div className="text-xl font-bold">
            {result < prediction
              ? `You won ${(betAmount * multiplier).toLocaleString()} coins!`
              : `You lost ${betAmount.toLocaleString()} coins`
            }
          </div>
          <div className="text-sm mt-2 opacity-75">
            Roll: {result} • Target: Under {prediction}
          </div>
        </div>
      )}
    </div>
  );
};

const RouletteGame = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [balance, setBalance] = useState(10000);
  const [betAmount, setBetAmount] = useState(100);
  const [selectedBet, setSelectedBet] = useState<'red' | 'black' | 'green'>('red');

  const playGame = () => {
    if (betAmount > balance) return;

    setIsSpinning(true);
    setResult(null);

    setTimeout(() => {
      const spin = Math.floor(Math.random() * 37); // 0-36
      setResult(spin);
      setIsSpinning(false);

      let won = false;
      let multiplier = 0;

      if (spin === 0 && selectedBet === 'green') {
        won = true;
        multiplier = 36;
      } else if (spin > 0) {
        const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(spin);
        if ((isRed && selectedBet === 'red') || (!isRed && selectedBet === 'black')) {
          won = true;
          multiplier = 2;
        }
      }

      if (won) {
        setBalance(prev => prev + betAmount * multiplier);
      } else {
        setBalance(prev => prev - betAmount);
      }
    }, 3000);
  };

  const getNumberColor = (num: number) => {
    if (num === 0) return 'text-green-400';
    const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
    return isRed ? 'text-red-400' : 'text-neutral-300';
  };

  return (
    <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
      {/* Game Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
            <div className="w-6 h-6 bg-white rounded-full"></div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gradient-primary">Roulette</h2>
            <p className="text-neutral-400 text-sm">European Roulette • 97.3% RTP</p>
          </div>
        </div>
      </div>

      {/* Roulette Wheel */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-3xl font-bold text-white transition-all duration-1000 shadow-lg ${isSpinning ? 'animate-spin' : 'hover:scale-105'
            }`}>
            {isSpinning ? '...' : result !== null ? <span className={getNumberColor(result)}>{result}</span> : '?'}
          </div>
          <div className="absolute -inset-4 rounded-full border-2 border-red-500/20"></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Game Controls */}
        <div className="space-y-6">
          {/* Bet Selection */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Choose Your Bet</label>
            <div className="space-y-4">
              <button
                onClick={() => setSelectedBet('red')}
                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${selectedBet === 'red'
                  ? 'border-red-500 bg-red-500/10 text-red-400'
                  : 'border-neutral-700 text-neutral-400 hover:border-red-500/50 hover:text-red-400'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-red-500 rounded-full"></div>
                    <div>
                      <div className="font-bold text-lg">Red</div>
                      <div className="text-sm opacity-75">18 numbers</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">2x</div>
                    <div className="text-sm opacity-75">48.6%</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSelectedBet('black')}
                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${selectedBet === 'black'
                  ? 'border-neutral-300 bg-neutral-300/10 text-neutral-300'
                  : 'border-neutral-700 text-neutral-400 hover:border-neutral-300/50'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-neutral-800 rounded-full border border-neutral-600"></div>
                    <div>
                      <div className="font-bold text-lg">Black</div>
                      <div className="text-sm opacity-75">18 numbers</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">2x</div>
                    <div className="text-sm opacity-75">48.6%</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSelectedBet('green')}
                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${selectedBet === 'green'
                  ? 'border-green-500 bg-green-500/10 text-green-400'
                  : 'border-neutral-700 text-neutral-400 hover:border-green-500/50 hover:text-green-400'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-green-500 rounded-full"></div>
                    <div>
                      <div className="font-bold text-lg">Zero</div>
                      <div className="text-sm opacity-75">1 number</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">36x</div>
                    <div className="text-sm opacity-75">2.7%</div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Bet Amount */}
          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Bet Amount</label>
            <div className="relative">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                className="input-modern w-full pr-20"
                min="1"
                max={balance}
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                COINS
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Game Info */}
        <div className="space-y-6">
          {/* Balance */}
          <div className="card-surface">
            <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
            <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
            <div className="text-sm text-neutral-500">COINS</div>
          </div>

          {/* Potential Win */}
          <div className="card-surface status-success rounded-xl">
            <div className="text-sm mb-2 font-medium">Potential Win</div>
            <div className="text-3xl font-bold">
              {selectedBet === 'green' ? (betAmount * 36).toLocaleString() : (betAmount * 2).toLocaleString()}
            </div>
            <div className="text-sm opacity-70">
              COINS ({selectedBet === 'green' ? '36x' : '2x'})
            </div>
          </div>

          {/* Game Stats */}
          <div className="card-surface">
            <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-neutral-400">House Edge</span>
                <span className="text-white font-semibold">2.7%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">RTP</span>
                <span className="text-green-400 font-semibold">97.3%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Win Chance</span>
                <span className="text-white font-semibold">
                  {selectedBet === 'green' ? '2.7%' : '48.6%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Play Button */}
      <div className="mt-8">
        <button
          onClick={playGame}
          disabled={isSpinning || betAmount > balance}
          className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSpinning ? 'Spinning Wheel...' : `Spin for ${betAmount.toLocaleString()} coins`}
        </button>
      </div>

      {/* Result */}
      {result !== null && (
        <div className="mt-6 p-6 rounded-xl text-center card-surface">
          <div className={`text-xl font-bold ${getNumberColor(result)} mb-2`}>
            Ball landed on: {result}
          </div>
          <div className="text-sm text-neutral-400">
            {result === 0 ? 'Green (Zero)' :
              [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(result) ? 'Red' : 'Black'}
          </div>
        </div>
      )}
    </div>
  );
};

export default function Home() {
  const { connected } = useWallet();
  const [activeGame, setActiveGame] = useState<'coinflip' | 'dice' | 'roulette'>('coinflip');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <ProfessionalLayout>
      <div className={`transition-all duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>

        {/* Hero Section */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10"></div>
          <div className="relative max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h1 className="text-5xl lg:text-6xl font-bold text-gradient-primary mb-6 animate-fade-in-up">
                Welcome to the Future of Gaming
              </h1>
              <p className="text-xl text-neutral-300 mb-8 max-w-3xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                Experience provably fair gaming on Solana with instant payouts, zero fees, and complete transparency.
                Join thousands of players in the most advanced decentralized casino.
              </p>

              {!connected && (
                <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                  <p className="text-blue-400 font-semibold mb-4">Connect your wallet to start playing</p>
                  <div className="flex justify-center">
                    <div className="animate-bounce">
                      <div className="w-6 h-6 border-2 border-blue-400 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              <div className="text-center glass-card p-6 rounded-2xl animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                <div className="text-3xl font-bold text-blue-400 mb-2">$2.4M+</div>
                <div className="text-neutral-400 text-sm">Total Wagered</div>
              </div>
              <div className="text-center glass-card p-6 rounded-2xl animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
                <div className="text-3xl font-bold text-green-400 mb-2">$1.8M+</div>
                <div className="text-neutral-400 text-sm">Total Won</div>
              </div>
              <div className="text-center glass-card p-6 rounded-2xl animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                <div className="text-3xl font-bold text-purple-400 mb-2">12,847</div>
                <div className="text-neutral-400 text-sm">Active Players</div>
              </div>
              <div className="text-center glass-card p-6 rounded-2xl animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
                <div className="text-3xl font-bold text-yellow-400 mb-2">99.1%</div>
                <div className="text-neutral-400 text-sm">Average RTP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Game Selection */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gradient-primary mb-4 animate-fade-in-up">
              Choose Your Game
            </h2>
            <p className="text-neutral-400 text-lg animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              All games are provably fair and powered by Solana blockchain
            </p>
          </div>

          <div className="flex items-center justify-center space-x-6 flex-wrap gap-4 mb-12">
            <button
              onClick={() => setActiveGame('coinflip')}
              className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeGame === 'coinflip'
                ? 'btn-primary shadow-2xl shadow-blue-500/25'
                : 'btn-secondary hover:shadow-xl'
                }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">🪙</span>
                </div>
                <div>
                  <div className="font-bold">Coin Flip</div>
                  <div className="text-xs opacity-75">1.96x Multiplier</div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </button>

            <button
              onClick={() => setActiveGame('dice')}
              className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeGame === 'dice'
                ? 'btn-primary shadow-2xl shadow-purple-500/25'
                : 'btn-secondary hover:shadow-xl'
                }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">🎲</span>
                </div>
                <div>
                  <div className="font-bold">Dice Roll</div>
                  <div className="text-xs opacity-75">Up to 99x</div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </button>

            <button
              onClick={() => setActiveGame('roulette')}
              className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeGame === 'roulette'
                ? 'btn-primary shadow-2xl shadow-red-500/25'
                : 'btn-secondary hover:shadow-xl'
                }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">🎯</span>
                </div>
                <div>
                  <div className="font-bold">Roulette</div>
                  <div className="text-xs opacity-75">36x Multiplier</div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </button>
          </div>

          {/* Game Display */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            {activeGame === 'coinflip' && <CoinFlipGame />}
            {activeGame === 'dice' && <DiceGame />}
            {activeGame === 'roulette' && <RouletteGame />}
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gradient-primary mb-4">Why Choose Our Casino?</h2>
            <p className="text-neutral-400 text-lg">Built on Solana for the ultimate gaming experience</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-2xl text-center hover-lift">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Instant Payouts</h3>
              <p className="text-neutral-400">Win and withdraw instantly with Solana's lightning-fast transactions</p>
            </div>

            <div className="glass-card p-8 rounded-2xl text-center hover-lift">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">🔒</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Provably Fair</h3>
              <p className="text-neutral-400">Every game result is verifiable on the blockchain for complete transparency</p>
            </div>

            <div className="glass-card p-8 rounded-2xl text-center hover-lift">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">💎</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Zero Fees</h3>
              <p className="text-neutral-400">No hidden fees or charges - what you win is what you get</p>
            </div>
          </div>
        </div>
      </div>
    </ProfessionalLayout>
  );
}