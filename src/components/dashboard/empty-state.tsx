"use client";

import { ArrowRight, Github, Zap } from "lucide-react";

interface EmptyStateProps {
  onAddRepository: () => void;
}

export function EmptyState({ onAddRepository }: EmptyStateProps) {
  return (
    <div style={{ 
      minHeight: '60vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '800px', textAlign: 'center' }}>
        <div style={{ marginBottom: '48px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            marginBottom: '32px',
            boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)'
          }}>
            <Zap size={40} style={{ color: 'white' }} />
          </div>
          
          <h2 style={{
            fontSize: '48px',
            fontWeight: '700',
            marginBottom: '16px',
            background: 'linear-gradient(to bottom, #ffffff, #a0a0a0)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            Welcome to DepSync!
          </h2>
          
          <p style={{
            fontSize: '18px',
            color: '#a0a0a0',
            marginBottom: '12px',
            fontWeight: '400'
          }}>
            Your automated dependency migration assistant is ready to go.
          </p>
          
          <p style={{
            fontSize: '15px',
            color: '#71717a',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Connect your repositories to start monitoring dependency updates and receive AI-powered migration PRs.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '48px',
          maxWidth: '750px',
          margin: '0 auto 48px'
        }}>
          {[
            { Icon: Github, color: '#3b82f6', title: 'Connect Repos', desc: 'Select repositories to monitor for dependency changes' },
            { Icon: Zap, color: '#8b5cf6', title: 'Auto-Detect Changes', desc: 'Webhooks monitor for dependency updates in real-time' },
            { Icon: ArrowRight, color: '#10b981', title: 'Get Migration PRs', desc: 'AI analyzes changes and creates PRs with code fixes' }
          ].map(({ Icon, color, title, desc }) => (
            <div key={title} style={{
              padding: '28px 24px',
              borderRadius: '12px',
              border: '1px solid #27272a',
              backgroundColor: '#09090b',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#3f3f46';
              e.currentTarget.style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#27272a';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                background: `${color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                margin: '0 auto 16px'
              }}>
                <Icon size={24} style={{ color }} />
              </div>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                marginBottom: '8px',
                color: '#ffffff'
              }}>
                {title}
              </h3>
              <p style={{
                fontSize: '13px',
                color: '#71717a',
                lineHeight: '1.5',
                margin: 0
              }}>
                {desc}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            console.log("Button clicked! Opening modal...");
            onAddRepository();
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 28px',
            backgroundColor: '#ffffff',
            color: '#000000',
            borderRadius: '10px',
            fontSize: '15px',
            fontWeight: '600',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(255, 255, 255, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f5f5f5';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 255, 255, 0.1)';
          }}
        >
          <Github size={20} />
          <span>Connect Your First Repository</span>
          <ArrowRight size={20} />
        </button>

        <p style={{
          fontSize: '13px',
          color: '#71717a',
          marginTop: '24px'
        }}>
          DepSync will install webhooks and start monitoring automatically
        </p>
      </div>
    </div>
  );
}

