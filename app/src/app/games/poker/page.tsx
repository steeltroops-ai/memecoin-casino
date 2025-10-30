'use client';

import React from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const ComingSoonGame = ({ gameName, description, features }: { gameName: string; description: string; features: string[] }) => (
    <div className="glass-elevated rounded-2xl p-8 text-center">
        <div className="text-6xl mb-6">🚧</div>
        <h2 className="text-3xl font-bold text-gradient-primary mb-4">Coming Soon</h2>
        <p className="text-neutral-400 text-lg mb-8">{description}</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {features.map((feature, index) => (
                <div key={index} className="card-surface p-4 rounded-xl">
                    <div className="text-sm text-neutral-300">{feature}</div>
                </div>
            ))}
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">Get Notified</h3>
            <p className="text-neutral-400 text-sm mb-4">
                Be the first to know when {gameName} launches!
            </p>
            <div className="flex gap-3">
                <input
                    type="email"
                    placeholder="Enter your email"
                    className="input-modern flex-1"
                />
                <button className="btn-primary px-6">Notify Me</button>
            </div>
        </div>
    </div>
);

export default function PokerPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">♠️</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Poker</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full">NEW</span>
                                <span className="text-neutral-400">Texas Hold'em & more</span>
                            </div>
                        </div>
                    </div>
                </div>

                <ComingSoonGame
                    gameName="Poker"
                    description="Play Texas Hold'em and other poker variants against the house or other players with provably fair dealing!"
                    features={[
                        "Texas Hold'em",
                        "Caribbean Stud",
                        "Three Card Poker",
                        "Video Poker",
                        "Tournament Mode",
                        "Multi-Table Play"
                    ]}
                />
            </div>
        </ProfessionalLayout>
    );
}