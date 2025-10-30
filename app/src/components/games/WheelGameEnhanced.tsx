'use client';

import React, { useState } from 'react';

const WheelGameEnhanced = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [balance, setBalance] = useState(10000);
  const [betAmount, setBetAmount] = useState(100);
  const [rotation, setRotation] = useState(0);

  // Wheel segments with different multipliers
  const segments = [
    { multiplier: 1.2, color: '#3b82f6', chance: 25 },
    { multiplier: 1.5, color: '#10b981', chance: 20 },
    { multiplier: 2, color: '#eab308', chance: 15 },
    { multiplier: 3, color: '#f97316', chance: 12 },
    { multiplier: 5, color: '#ef4444', chance: 10 },
    { multiplier: 10, color: '#8b5cf6', chance: 8 },
    { multiplier: 20, color: '#ec4899', chance: 5 },
    { multiplier: 50, color: '#6366f1', chance: 5 }
  ];

  const spinWheel = () => {
    if (betAmount > balance || isSpinning) return;

    setIsSpinning(true);
    setResult(null);

    // Calculate weighted random result
    const random = Math.random() * 100;
    let cumulative = 0;
    let resultIndex = 0;

    for (let i = 0; i < segments.length; i++) {
      cumulative += segments[i].chance;
      if (random <= cumulative) {
        resultIndex = i;
        break;
      }
    }

    // Calculate rotation
    const spins = 5 + Math.random() * 5;
    const segmentAngle = 360 / segments.length;
    const finalAngle = resultIndex * segmentAngle;
    const totalRotation = rotation + (spins * 360) + finalAngle;

    setRotation(totalRotation);

    setTimeout(() => {
      setResult(resultIndex);
      setIsSpinning(false);
      const multiplier = segments[resultIndex].multiplier;
      setBalance(prev => prev + (betAmount * multiplier) - betAmount);
    }, 3000);
  };

  return (
    <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
            <span className="text-white text-2xl">🎡</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gradient-primary">Wheel of Fortune</h2>
            <p className="text-neutral-400 text-sm">Up to 50x Multiplier • Spin to Win</p>
          </div>
        </div>
      </div>

      <div className="flex justify-center mb-8">
        <div className="relative">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
            <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-white shadow-lg"></div>
          </div>

          <div
            className={`w-64 h-64 rounded-full relative border-4 border-white shadow-2xl transition-transform duration-3000 ease-out ${isSpinning ? '' : 'hover:scale-105'}`}
            style={{
              transform: `rotate(${rotation}deg)`,
              background: `conic-gradient(
                                ${segments.map((segment, index) => {
                const startAngle = (index * 360) / segments.length;
                const endAngle = ((index + 1) * 360) / segments.length;
                return `${segment.color} ${startAngle}deg ${endAngle}deg`;
              }).join(', ')}
                            )`
            }}
          >
            {segments.map((segment, index) => {
              const angle = (360 / segments.length) * index + (360 / segments.length / 2);
              const radian = (angle * Math.PI) / 180;
              const x = 50 + 35 * Math.cos(radian - Math.PI / 2);
              const y = 50 + 35 * Math.sin(radian - Math.PI / 2);

              return (
                <div
                  key={index}
                  className="absolute text-white font-bold transform -translate-x-1/2 -translate-y-1/2 bg-black/40 rounded-full w-10 h-10 flex items-center justify-center text-xs border border-white/20"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                  }}
                >
                  {segment.multiplier}x
                </div>
              );
            })}

            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-2 border-gray-300 shadow-lg flex items-center justify-center">
              <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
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
                disabled={isSpinning}
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                COINS
              </div>
            </div>
          </div>

          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Quick Bet</label>
            <div className="grid grid-cols-4 gap-3">
              {[100, 500, 1000, 5000].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setBetAmount(Math.min(amount, balance))}
                  disabled={isSpinning}
                  className="btn-ghost py-2 px-3 text-sm"
                >
                  {amount.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-lg font-semibold text-neutral-200 mb-4">Multipliers & Chances</label>
            <div className="space-y-2">
              {segments.map((segment, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-neutral-800/30">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: segment.color }}
                    ></div>
                    <span className="font-semibold text-white">{segment.multiplier}x</span>
                  </div>
                  <span className="text-neutral-400 text-sm">{segment.chance}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface">
            <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
            <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
            <div className="text-sm text-neutral-500">COINS</div>
          </div>

          {result !== null && (
            <div className="card-surface status-success rounded-xl">
              <div className="text-sm mb-2 font-medium">Last Result</div>
              <div className="text-3xl font-bold">{segments[result].multiplier}x</div>
              <div className="text-sm opacity-70">
                Won {(betAmount * segments[result].multiplier).toLocaleString()} COINS
              </div>
            </div>
          )}

          <div className="card-surface">
            <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-neutral-400">House Edge</span>
                <span className="text-white font-semibold">2.5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">RTP</span>
                <span className="text-green-400 font-semibold">97.5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Max Multiplier</span>
                <span className="text-yellow-400 font-semibold">50x</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={spinWheel}
          disabled={isSpinning || betAmount > balance}
          className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSpinning ? 'Spinning Wheel...' : `Spin for ${betAmount.toLocaleString()} coins`}
        </button>
      </div>

      {result !== null && !isSpinning && (
        <div className="mt-6 p-6 rounded-xl text-center status-success">
          <div className="text-xl font-bold">
            You won {(betAmount * segments[result].multiplier).toLocaleString()} coins!
          </div>
          <div className="text-sm mt-2 opacity-75">
            Landed on {segments[result].multiplier}x multiplier
          </div>
        </div>
      )}
    </div>
  );
};

export { WheelGameEnhanced };