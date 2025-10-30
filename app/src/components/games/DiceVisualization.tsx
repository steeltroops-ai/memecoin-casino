'use client';

import React, { FC } from 'react';

interface DiceVisualizationProps {
    diceValue: number;
    isRolling: boolean;
    isWinning?: boolean;
    className?: string;
}

export const DiceVisualization: FC<DiceVisualizationProps> = ({
    diceValue,
    isRolling,
    isWinning = false,
    className = ''
}) => {
    const getDiceFaceRotation = (value: number) => {
        if (value <= 6) {
            const rotations = {
                1: 'rotateX(0deg) rotateY(0deg)',
                2: 'rotateX(0deg) rotateY(90deg)',
                3: 'rotateX(0deg) rotateY(180deg)',
                4: 'rotateX(0deg) rotateY(-90deg)',
                5: 'rotateX(90deg) rotateY(0deg)',
                6: 'rotateX(-90deg) rotateY(0deg)'
            };
            return rotations[value as keyof typeof rotations] || 'rotateX(0deg) rotateY(0deg)';
        }
        return 'rotateX(-90deg) rotateY(0deg)';
    };

    return (
        <div className={`flex justify-center ${className}`}>
            <div className="relative perspective-1000">
                <div
                    className={`dice-container ${isRolling ? 'rolling' : ''} ${isWinning ? 'winning' : ''}`}
                >
                    <div
                        className="dice"
                        style={{
                            transform: !isRolling ? getDiceFaceRotation(diceValue) : undefined
                        }}
                    >
                        <div className="dice-face dice-face-1">
                            <div className="dot dot-center"></div>
                        </div>
                        <div className="dice-face dice-face-2">
                            <div className="dot dot-top-left"></div>
                            <div className="dot dot-bottom-right"></div>
                        </div>
                        <div className="dice-face dice-face-3">
                            <div className="dot dot-top-left"></div>
                            <div className="dot dot-center"></div>
                            <div className="dot dot-bottom-right"></div>
                        </div>
                        <div className="dice-face dice-face-4">
                            <div className="dot dot-top-left"></div>
                            <div className="dot dot-top-right"></div>
                            <div className="dot dot-bottom-left"></div>
                            <div className="dot dot-bottom-right"></div>
                        </div>
                        <div className="dice-face dice-face-5">
                            <div className="dot dot-top-left"></div>
                            <div className="dot dot-top-right"></div>
                            <div className="dot dot-center"></div>
                            <div className="dot dot-bottom-left"></div>
                            <div className="dot dot-bottom-right"></div>
                        </div>
                        <div className="dice-face dice-face-6">
                            <div className="dot dot-top-left"></div>
                            <div className="dot dot-top-right"></div>
                            <div className="dot dot-middle-left"></div>
                            <div className="dot dot-middle-right"></div>
                            <div className="dot dot-bottom-left"></div>
                            <div className="dot dot-bottom-right"></div>
                        </div>
                    </div>

                    {!isRolling && diceValue > 6 && (
                        <div className="dice-number-display">
                            {diceValue}
                        </div>
                    )}
                </div>

                {isWinning && (
                    <div className="absolute -top-2 -right-2 z-10">
                        <div className="w-6 h-6 bg-neon-green rounded-full flex items-center justify-center text-black font-bold text-xs animate-pulse">
                            ✓
                        </div>
                    </div>
                )}

                {isRolling && (
                    <div className="dice-particles">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className={`particle particle-${i + 1}`}></div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};