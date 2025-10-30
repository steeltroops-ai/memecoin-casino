'use client';

import React from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';
import { WheelGameEnhanced } from '../../../components/games/WheelGameEnhanced';

export default function WheelPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">🎡</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Wheel</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-neutral-400">Up to 50x multiplier</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Spin the wheel of fortune and win big! Multiple segments with different multipliers and chances.
                    </p>
                </div>
                <WheelGameEnhanced />
            </div>
        </ProfessionalLayout>
    );
}