/**
 * Sidebar Demo Component
 * Simple demo to test the sidebar functionality
 */

'use client';

import React from 'react';
import styled from 'styled-components';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../styles/theme';
import { Sidebar } from './Sidebar';

const DemoContainer = styled.div`
  display: flex;
  height: 100vh;
  background: ${({ theme }) => theme.colors.gray[900]};
`;

const MainContent = styled.main`
  flex: 1;
  margin-left: 17.5rem;
  padding: ${({ theme }) => theme.spacing[6]};
  color: ${({ theme }) => theme.colors.primary.white};
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    margin-left: 0;
  }
`;

const Title = styled.h1`
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.blue.bright};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const Description = styled.p`
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
  color: ${({ theme }) => theme.colors.gray[300]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

export const SidebarDemo: React.FC = () => {
    return (
        <ThemeProvider theme={theme}>
            <DemoContainer>
                <Sidebar />
                <MainContent>
                    <Title>Sidebar Navigation Demo</Title>
                    <Description>
                        This demo showcases the new sidebar navigation system with:
                    </Description>
                    <ul>
                        <li>Collapsible functionality with smooth animations</li>
                        <li>DJI-inspired color scheme and design</li>
                        <li>Stake-style hover effects and interactions</li>
                        <li>Game category navigation with icons</li>
                        <li>Responsive mobile behavior</li>
                        <li>Accessibility features and keyboard navigation</li>
                    </ul>
                    <Description>
                        Try collapsing the sidebar using the button in the header, or resize your window to see the mobile behavior.
                    </Description>
                </MainContent>
            </DemoContainer>
        </ThemeProvider>
    );
};

export default SidebarDemo;