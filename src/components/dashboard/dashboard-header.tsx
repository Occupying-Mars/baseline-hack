"use client";

import { LogOut, Settings, Bell, Search } from "lucide-react";
import { signOut } from "@/lib/auth-client";

interface User {
  id: string;
  name?: string;
  email?: string;
  image?: string;
}

interface DashboardHeaderProps {
  user: User;
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <header style={{
      borderBottom: '1px solid #27272a',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '16px 20px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Search size={18} style={{ color: 'white' }} />
            </div>
            <h1 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#ffffff',
              letterSpacing: '-0.01em'
            }}>
              Baseline Checker
            </h1>
            <span style={{
              fontSize: '13px',
              color: '#71717a',
              paddingLeft: '12px',
              borderLeft: '1px solid #27272a'
            }}>
              Web Standards Detection
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button 
              style={{
                position: 'relative',
                padding: '8px',
                color: '#a1a1aa',
                background: 'transparent',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#18181b';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#a1a1aa';
              }}
            >
              <Bell size={18} />
              <span style={{
                position: 'absolute',
                top: '6px',
                right: '6px',
                width: '8px',
                height: '8px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                border: '2px solid #000000'
              }}></span>
            </button>

            <button 
              style={{
                padding: '8px',
                color: '#a1a1aa',
                background: 'transparent',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#18181b';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#a1a1aa';
              }}
            >
              <Settings size={18} />
            </button>

            <div style={{
              height: '24px',
              width: '1px',
              backgroundColor: '#27272a',
              margin: '0 4px'
            }} />

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '6px 12px 6px 6px',
              borderRadius: '10px',
              border: '1px solid #27272a',
              backgroundColor: '#09090b'
            }}>
              {user.image && (
                <img
                  src={user.image}
                  alt={user.name || user.email || "User"}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: '1px solid #27272a'
                  }}
                />
              )}
              <span style={{
                fontSize: '14px',
                fontWeight: '500',
                color: '#e4e4e7'
              }}>
                {user.name || user.email}
              </span>
            </div>

            <button
              onClick={() => signOut()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                fontSize: '13px',
                color: '#a1a1aa',
                background: 'transparent',
                border: '1px solid #27272a',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#18181b';
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.borderColor = '#3f3f46';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#a1a1aa';
                e.currentTarget.style.borderColor = '#27272a';
              }}
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
