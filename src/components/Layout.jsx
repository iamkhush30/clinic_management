import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import {
  LayoutDashboard, Users, UserRound, CalendarDays,
  Settings, LogOut, Bell, Search, Menu, X,
  ChevronLeft, Activity, Shield
} from 'lucide-react';

const SidebarLink = ({ to, icon: Icon, label, active, collapsed }) => (
  <Link
    to={to}
    className={`sidebar-link ${active ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`}
  >
    <Icon size={20} />
    {!collapsed && <span className="font-medium whitespace-nowrap">{label}</span>}
  </Link>
);

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = {
    admin: [
      { to: '/admin/users', icon: Users, label: 'Staff & Patients' },
      { to: '/admin/settings', icon: Settings, label: 'Clinic Settings' },
    ],
    patient: [
      { to: '/patient/book', icon: CalendarDays, label: 'Book Visit' },
      { to: '/patient/appointments', icon: UserRound, label: 'My Records' },
    ],
    receptionist: [
      { to: '/receptionist/queue', icon: Activity, label: 'Live Queue' },
      { to: '/receptionist/reports', icon: Shield, label: 'Reports' },
    ],
    doctor: [
      { to: '/doctor/queue', icon: Activity, label: 'Patient Queue' },
    ]
  };

  const currentMenu = menuItems[user?.role] || [];

  return (
    <div className="flex h-screen bg-[#f5f6f8] overflow-hidden text-[#1f2937]">
      <aside className={`hidden md:flex flex-col border-r border-[#d7dde5] bg-white ${isCollapsed ? 'w-[84px]' : 'w-[240px]'}`}>
        <div className="p-4 flex items-center justify-between border-b border-[#e4e9ef]">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#2d6a4f] flex items-center justify-center text-white">
                <Activity size={18} />
              </div>
              <span className="text-lg font-semibold">
                ClinicFlow
              </span>
            </div>
          )}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="btn border border-[#d7dde5] bg-white px-2 py-1"
          >
            {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto no-scrollbar">
          {currentMenu.map((item) => (
            <SidebarLink 
              key={item.to}
              {...item}
              active={location.pathname === item.to}
              collapsed={isCollapsed}
            />
          ))}
        </nav>

        <div className="p-3 border-t border-[#e4e9ef]">
          <button 
            onClick={logout}
            className={`btn w-full border border-[#e3b8b8] text-[#af4444] bg-[#fff8f8] ${isCollapsed ? 'justify-center px-0' : 'justify-start'}`}
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="font-semibold">Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-4 border-b border-[#d7dde5] bg-white">
          <div className="flex items-center gap-4 md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="btn border border-[#d7dde5] bg-white px-2 py-1"
            >
              <Menu size={24} />
            </button>
            <span className="text-lg font-semibold">ClinicFlow</span>
          </div>

          <div className="hidden md:flex flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7a8495]" size={16} />
            <input 
              type="text" 
              placeholder="Search records" 
              className="input pl-9"
            />
          </div>

          <div className="flex items-center gap-3">
            <button className="btn border border-[#d7dde5] bg-white text-[#5d6775] px-2 py-1">
              <Bell size={20} />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold">{user?.name || 'User'}</p>
                <p className="text-[11px] uppercase text-[#5d6775]">{user?.role}</p>
              </div>
              <div className="w-9 h-9 rounded bg-[#2d6a4f] flex items-center justify-center font-semibold text-white">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-5 md:p-7 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {isMobileMenuOpen && (
        <>
          <div 
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/30 z-[100]"
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-white border-r border-[#d7dde5] z-[101] p-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Activity className="text-[#2d6a4f]" size={22} />
                <span className="text-lg font-semibold">ClinicFlow</span>
              </div>
              <button className="btn border border-[#d7dde5] bg-white px-2 py-1" onClick={() => setIsMobileMenuOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <nav className="space-y-1">
              {currentMenu.map((item) => (
                <Link 
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`sidebar-link ${location.pathname === item.to ? 'active' : ''}`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </>
      )}
    </div>
  );
};

export default Layout;
