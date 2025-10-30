import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Import all UI components for visual testing
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GameCard } from '@/components/ui/GameCard';
import { Header } from '@/components/ui/Header';
import { Sidebar } from '@/components/ui/Sidebar';
import { Input } from '@/components/ui/Input';

// Mock wallet adapter for consistent testing
jest.mock('@solana/wallet-adapter-react', () => ({
  useWallet: () => ({
    conne