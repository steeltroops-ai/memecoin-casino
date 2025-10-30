/**
 * BetSlider Component - Stake-style range slider with DJI blue track
 * Based on requirements 3.4, 2.2, 6.2, 8.4
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import styled, { css } from 'styled-components';

export interface BetSliderProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max: number;
    step?: number;
    disabled?: boolean;
    showLabels?: boolean;
    showValue?: boolean;
    formatValue?: (value: number) => string;
    className?: string;
}

// Container for the slider
const SliderContainer = styled.div`
  width: 100%;
  padding: ${({ theme }) => theme.spacing[4]} 0;
`;

// Label container
const SliderLabels = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const SliderLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.secondary.lightGray};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

const SliderValue = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  color: ${({ theme }) => theme.colors.blue.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
`;

// Slider track container
const SliderTrackContainer = styled.div`
  position: relative;
  width: 100%;
  height: 2rem;
  display: flex;
  align-items: center;
  cursor: pointer;

  &:hover {
    .slider-thumb {
      transform: scale(1.1);
    }
  }
`;

// Background track
const SliderTrack = styled.div`
  position: relative;
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: ${({ theme }) => theme.borderRadius.full};
  overflow: hidden;
`;

// Active track (filled portion)
const SliderTrackActive = styled.div<{ $percentage: number }>`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: ${({ $percentage }) => $percentage}%;
  background: linear-gradient(90deg, 
    ${({ theme }) => theme.colors.blue.secondary} 0%, 
    ${({ theme }) => theme.colors.blue.primary} 50%, 
    ${({ theme }) => theme.colors.blue.bright} 100%
  );
  border-radius: ${({ theme }) => theme.borderRadius.full};
  transition: width ${({ theme }) => theme.animations.duration.fast} ${({ theme }) => theme.animations.easing.easeOut};
  
  /* Glow effect */
  box-shadow: 0 0 10px rgba(0, 170, 255, 0.3);
`;

// Slider thumb (handle)
const SliderThumb = styled.div<{ $percentage: number; $isDragging: boolean; $disabled: boolean }>`
  position: absolute;
  top: 50%;
  left: ${({ $percentage }) => $percentage}%;
  transform: translate(-50%, -50%);
  width: 1.5rem;
  height: 1.5rem;
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.blue.bright}, 
    ${({ theme }) => theme.colors.blue.primary}
  );
  border: 2px solid ${({ theme }) => theme.colors.primary.white};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  cursor: ${({ $disabled }) => $disabled ? 'not-allowed' : 'grab'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  box-shadow: ${({ theme }) => theme.shadows.md}, 
              0 0 15px rgba(0, 170, 255, 0.4);
  z-index: 2;

  ${({ $isDragging }) => $isDragging && css`
    cursor: grabbing;
    transform: translate(-50%, -50%) scale(1.2);
    box-shadow: ${({ theme }) => theme.shadows.lg}, 
                0 0 25px rgba(0, 170, 255, 0.6);
  `}

  ${({ $disabled }) => $disabled && css`
    opacity: 0.5;
    background: ${({ theme }) => theme.colors.secondary.darkGray};
    box-shadow: ${({ theme }) => theme.shadows.sm};
  `}

  /* Focus styles for accessibility */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }

  /* Hover effect */
  &:hover:not([disabled]) {
    transform: translate(-50%, -50%) scale(1.1);
    box-shadow: ${({ theme }) => theme.shadows.lg}, 
                0 0 20px rgba(0, 170, 255, 0.5);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

// Hidden input for accessibility
const HiddenInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
  }
`;

// Tick marks for visual reference
const SliderTicks = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  height: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: ${({ theme }) => theme.spacing[1]};
`;

const SliderTick = styled.div<{ $isActive: boolean }>`
  width: 2px;
  height: 0.25rem;
  background: ${({ $isActive, theme }) =>
        $isActive ? theme.colors.blue.primary : 'rgba(255, 255, 255, 0.2)'
    };
  border-radius: ${({ theme }) => theme.borderRadius.full};
  transition: background ${({ theme }) => theme.animations.duration.fast} ease;
`;

export const BetSlider: React.FC<BetSliderProps> = ({
    value,
    onChange,
    min = 0,
    max,
    step = 1,
    disabled = false,
    showLabels = true,
    showValue = true,
    formatValue,
    className
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const sliderRef = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);

    // Calculate percentage for positioning
    const percentage = ((value - min) / (max - min)) * 100;

    // Format value for display
    const displayValue = formatValue ? formatValue(value) : value.toLocaleString();

    // Handle value change from position
    const updateValueFromPosition = useCallback((clientX: number) => {
        if (!sliderRef.current || disabled) return;

        const rect = sliderRef.current.getBoundingClientRect();
        const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const newValue = min + percentage * (max - min);

        // Round to nearest step
        const steppedValue = Math.round(newValue / step) * step;
        const clampedValue = Math.max(min, Math.min(max, steppedValue));

        if (clampedValue !== value) {
            onChange(clampedValue);
        }
    }, [min, max, step, value, onChange, disabled]);

    // Mouse event handlers
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (disabled) return;

        e.preventDefault();
        setIsDragging(true);
        updateValueFromPosition(e.clientX);
    }, [disabled, updateValueFromPosition]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging || disabled) return;
        updateValueFromPosition(e.clientX);
    }, [isDragging, disabled, updateValueFromPosition]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    // Touch event handlers for mobile
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        if (disabled) return;

        e.preventDefault();
        setIsDragging(true);
        updateValueFromPosition(e.touches[0].clientX);
    }, [disabled, updateValueFromPosition]);

    const handleTouchMove = useCallback((e: TouchEvent) => {
        if (!isDragging || disabled) return;
        e.preventDefault();
        updateValueFromPosition(e.touches[0].clientX);
    }, [isDragging, disabled, updateValueFromPosition]);

    const handleTouchEnd = useCallback(() => {
        setIsDragging(false);
    }, []);

    // Keyboard navigation
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (disabled) return;

        let newValue = value;

        switch (e.key) {
            case 'ArrowLeft':
            case 'ArrowDown':
                e.preventDefault();
                newValue = Math.max(min, value - step);
                break;
            case 'ArrowRight':
            case 'ArrowUp':
                e.preventDefault();
                newValue = Math.min(max, value + step);
                break;
            case 'Home':
                e.preventDefault();
                newValue = min;
                break;
            case 'End':
                e.preventDefault();
                newValue = max;
                break;
            case 'PageDown':
                e.preventDefault();
                newValue = Math.max(min, value - step * 10);
                break;
            case 'PageUp':
                e.preventDefault();
                newValue = Math.min(max, value + step * 10);
                break;
            default:
                return;
        }

        if (newValue !== value) {
            onChange(newValue);
        }
    }, [value, min, max, step, onChange, disabled]);

    // Set up global event listeners for dragging
    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.addEventListener('touchmove', handleTouchMove, { passive: false });
            document.addEventListener('touchend', handleTouchEnd);

            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                document.removeEventListener('touchmove', handleTouchMove);
                document.removeEventListener('touchend', handleTouchEnd);
            };
        }
    }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

    // Generate tick marks
    const tickCount = 5;
    const ticks = Array.from({ length: tickCount }, (_, i) => {
        const tickValue = min + (i / (tickCount - 1)) * (max - min);
        const isActive = value >= tickValue;
        return { value: tickValue, isActive };
    });

    return (
        <SliderContainer className={className}>
            {showLabels && (
                <SliderLabels>
                    <SliderLabel>Bet Amount</SliderLabel>
                    {showValue && (
                        <SliderValue>{displayValue}</SliderValue>
                    )}
                </SliderLabels>
            )}

            <SliderTrackContainer
                ref={sliderRef}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
            >
                <SliderTrack>
                    <SliderTrackActive $percentage={percentage} />
                </SliderTrack>

                <SliderThumb
                    ref={thumbRef}
                    className="slider-thumb"
                    $percentage={percentage}
                    $isDragging={isDragging}
                    $disabled={disabled}
                    tabIndex={disabled ? -1 : 0}
                    role="slider"
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuenow={value}
                    aria-valuetext={displayValue}
                    onKeyDown={handleKeyDown}
                />

                <HiddenInput
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    disabled={disabled}
                    aria-hidden="true"
                    tabIndex={-1}
                />

                <SliderTicks>
                    {ticks.map((tick, index) => (
                        <SliderTick
                            key={index}
                            $isActive={tick.isActive}
                        />
                    ))}
                </SliderTicks>
            </SliderTrackContainer>
        </SliderContainer>
    );
};

export default BetSlider;