'use client';

import React, { useState, useEffect } from 'react';
import ProfessionalSidebar from './ProfessionalSidebar';
import ProfessionalHeader from './ProfessionalHeader';

interface ProfessionalLayoutProps {
    children: React.ReactNode;
}

const ProfessionalLayout: React.FC<ProfessionalLayoutProps> = ({ children }) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth < 1024;
            setIsMobile(mobile);
            if (mobile) {
                setSidebarCollapsed(true);
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const toggleSidebar = () => {
        setSidebarCollapsed(!sidebarCollapsed);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900">
            {/* Sidebar */}
            <ProfessionalSidebar
                collapsed={sidebarCollapsed}
                onToggle={toggleSidebar}
            />

            {/* Header */}
            <ProfessionalHeader
                sidebarCollapsed={sidebarCollapsed}
                onToggleSidebar={toggleSidebar}
            />

            {/* Main Content */}
            <main className={`transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-72'
                } ${isMobile ? 'ml-0' : ''} pt-16`}>
                <div className="min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default ProfessionalLayout;