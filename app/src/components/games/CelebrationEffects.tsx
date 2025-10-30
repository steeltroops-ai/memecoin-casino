'use client';

import React, { FC, useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';

interface CelebrationEffectsProps {
    isActive: boolean;
    type: 'win' | 'loss' | 'jackpot';
    duration?: number;
}

export const CelebrationEffects: FC<CelebrationEffectsProps> = ({
    isActive,
    type,
    duration = 3000
}) => {
    const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

    useEffect(() => {
        if (isActive) {
            // Generate particles for celebration
            const newParticles = Array.from({ length: type === 'jackpot' ? 50 : 30 }, (_, i) => ({
                id: i,
                x: Math.random() * 100,
                y: Math.random() * 100,
                delay: Math.random() * 2
            }));
            setParticles(newParticles);

            // Clear particles after duration
            const timer = setTimeout(() => {
                setParticles([]);
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [isActive, type, duration]);

    if (!isActive) return null;

    return (
        <CelebrationContainer>
            {/* Confetti particles */}
            {particles.map((particle) => (
                <ConfettiParticle
                    key={particle.id}
                    type={type}
                    style={{
                        left: `${particle.x}%`,
                        top: `${particle.y}%`,
                        animationDelay: `${particle.delay}s`
                    }}
                />
            ))}

            {/* Fireworks for jackpot */}
            {type === 'jackpot' && (
                <>
                    <Firework style={{ left: '20%', top: '30%', animationDelay: '0.5s' }} />
                    <Firework style={{ left: '80%', top: '40%', animationDelay: '1s' }} />
                    <Firework style={{ left: '50%', top: '20%', animationDelay: '1.5s' }} />
                </>
            )}

            {/* Celebration text */}
            <CelebrationText type={type}>
                {type === 'win' && '🎉 WINNER! 🎉'}
                {type === 'loss' && '😔 Better luck next time'}
                {type === 'jackpot' && '💰 JACKPOT! 💰'}
            </CelebrationText>

            {/* Animated rings for big wins */}
            {(type === 'win' || type === 'jackpot') && (
                <>
                    <AnimatedRing delay={0} />
                    <AnimatedRing delay={0.5} />
                    <AnimatedRing delay={1} />
                </>
            )}
        </CelebrationContainer>
    );
};

// Styled Components for celebration effects

const confettiFall = keyframes`
  0% {
    transform: translateY(-100vh) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(720deg);
    opacity: 0;
  }
`;

const fireworkExplode = keyframes`
  0% {
    transform: scale(0);
    opacity: 1;
  }
  50% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
`;

const textBounce = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0) scale(1);
  }
  40% {
    transform: translateY(-20px) scale(1.1);
  }
  60% {
    transform: translateY(-10px) scale(1.05);
  }
`;

const ringExpand = keyframes`
  0% {
    transform: scale(0);
    opacity: 1;
  }
  100% {
    transform: scale(3);
    opacity: 0;
  }
`;

const CelebrationContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 9999;
  overflow: hidden;
`;

const ConfettiParticle = styled.div<{ type: 'win' | 'loss' | 'jackpot' }>`
  position: absolute;
  width: 8px;
  height: 8px;
  background: ${props => {
        switch (props.type) {
            case 'win':
                return `hsl(${Math.random() * 60 + 120}, 70%, 60%)`; // Green spectrum
            case 'jackpot':
                return `hsl(${Math.random() * 60 + 30}, 80%, 60%)`; // Gold spectrum
            case 'loss':
                return `hsl(${Math.random() * 30 + 200}, 50%, 50%)`; // Blue spectrum
            default:
                return '#0066cc';
        }
    }};
  border-radius: ${() => Math.random() > 0.5 ? '50%' : '0'};
  animation: ${confettiFall} ${() => 2 + Math.random() * 2}s linear infinite;
  transform-origin: center;
`;

const Firework = styled.div`
  position: absolute;
  width: 4px;
  height: 4px;
  background: radial-gradient(circle, #ffd700, #ff6600);
  border-radius: 50%;
  animation: ${fireworkExplode} 1s ease-out;

  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 2px;
    height: 20px;
    background: linear-gradient(to bottom, #ffd700, transparent);
    top: -10px;
    left: 1px;
  }

  &::before {
    transform: rotate(45deg);
  }

  &::after {
    transform: rotate(-45deg);
  }
`;

const CelebrationText = styled.div<{ type: 'win' | 'loss' | 'jackpot' }>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: ${props => props.type === 'jackpot' ? '3rem' : '2rem'};
  font-weight: 800;
  color: ${props => {
        switch (props.type) {
            case 'win': return '#00cc66';
            case 'jackpot': return '#ffd700';
            case 'loss': return '#6b7280';
            default: return '#0066cc';
        }
    }};
  text-shadow: 
    0 0 10px currentColor,
    0 0 20px currentColor,
    0 0 30px currentColor;
  animation: ${textBounce} 2s ease-in-out;
  text-align: center;
  white-space: nowrap;
  z-index: 10;

  @media (max-width: 768px) {
    font-size: ${props => props.type === 'jackpot' ? '2rem' : '1.5rem'};
  }
`;

const AnimatedRing = styled.div<{ delay: number }>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100px;
  height: 100px;
  border: 3px solid #0066cc;
  border-radius: 50%;
  animation: ${ringExpand} 2s ease-out infinite;
  animation-delay: ${props => props.delay}s;
`;

// Additional particle effects for enhanced celebrations
export const ParticleSystem: FC<{
    isActive: boolean;
    particleCount?: number;
    colors?: string[];
}> = ({
    isActive,
    particleCount = 20,
    colors = ['#0066cc', '#00aaff', '#ffffff']
}) => {
        if (!isActive) return null;

        return (
            <ParticleContainer>
                {Array.from({ length: particleCount }, (_, i) => (
                    <Particle
                        key={i}
                        color={colors[Math.floor(Math.random() * colors.length)]}
                        delay={Math.random() * 2}
                        duration={2 + Math.random() * 3}
                        angle={Math.random() * 360}
                        distance={50 + Math.random() * 100}
                    />
                ))}
            </ParticleContainer>
        );
    };

const particleMove = keyframes`
  0% {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(var(--end-x), var(--end-y)) scale(0);
    opacity: 0;
  }
`;

const ParticleContainer = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const Particle = styled.div<{
    color: string;
    delay: number;
    duration: number;
    angle: number;
    distance: number;
}>`
  position: absolute;
  width: 6px;
  height: 6px;
  background: ${props => props.color};
  border-radius: 50%;
  animation: ${particleMove} ${props => props.duration}s ease-out infinite;
  animation-delay: ${props => props.delay}s;
  --end-x: ${props => Math.cos(props.angle * Math.PI / 180) * props.distance}px;
  --end-y: ${props => Math.sin(props.angle * Math.PI / 180) * props.distance}px;
`;

// Glow effect component for winning elements
export const GlowEffect: FC<{
    isActive: boolean;
    color?: string;
    intensity?: 'low' | 'medium' | 'high';
    children: React.ReactNode;
}> = ({
    isActive,
    color = '#0066cc',
    intensity = 'medium',
    children
}) => {
        const glowIntensity = {
            low: '0 0 10px',
            medium: '0 0 20px',
            high: '0 0 30px'
        };

        return (
            <GlowContainer
                isActive={isActive}
                color={color}
                intensity={glowIntensity[intensity]}
            >
                {children}
            </GlowContainer>
        );
    };

const glowPulse = keyframes`
  0%, 100% {
    filter: drop-shadow(var(--glow-intensity) var(--glow-color));
  }
  50% {
    filter: drop-shadow(var(--glow-intensity) var(--glow-color)) 
            drop-shadow(var(--glow-intensity) var(--glow-color));
  }
`;

const GlowContainer = styled.div<{
    isActive: boolean;
    color: string;
    intensity: string;
}>`
  --glow-color: ${props => props.color};
  --glow-intensity: ${props => props.intensity};
  
  ${props => props.isActive && `
    animation: ${glowPulse} 1s ease-in-out infinite;
  `}
`;