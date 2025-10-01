"use client";

export default function HomePage() {
  return (
    <main style={{
      minHeight: '100vh',
      backgroundColor: '#000000',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Gradient background */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '800px',
        height: '800px',
        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        padding: '40px 20px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Logo/Icon */}
        <div style={{
          width: '80px',
          height: '80px',
          margin: '0 auto 32px',
          background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)'
        }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>

        <h1 style={{
          fontSize: '64px',
          fontWeight: '700',
          background: 'linear-gradient(to bottom, #ffffff, #a0a0a0)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '16px',
          letterSpacing: '-0.03em'
        }}>
          DepSync
        </h1>

        <p style={{
          fontSize: '24px',
          color: '#a0a0a0',
          marginBottom: '48px',
          fontWeight: '400'
        }}>
          Automated Dependency Migration Assistant
        </p>

        <p style={{
          fontSize: '16px',
          color: '#71717a',
          marginBottom: '48px',
          maxWidth: '500px',
          margin: '0 auto 48px',
          lineHeight: '1.6'
        }}>
          Monitor your repositories for dependency updates and receive AI-powered migration PRs with context-aware code changes.
        </p>

        <a 
          href="/auth/login"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#ffffff',
            color: '#000000',
            padding: '14px 32px',
            borderRadius: '10px',
            fontSize: '15px',
            fontWeight: '600',
            textDecoration: 'none',
            transition: 'all 0.2s ease',
            border: 'none',
            cursor: 'pointer',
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
          Get Started
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </a>

        {/* Features */}
        <div style={{
          marginTop: '80px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px',
          maxWidth: '700px',
          margin: '80px auto 0'
        }}>
          {[
            { icon: '🔍', title: 'Auto-Detect', desc: 'Monitor changes via webhooks' },
            { icon: '🤖', title: 'AI-Powered', desc: 'Smart code analysis' },
            { icon: '🚀', title: 'PRs Ready', desc: 'Migration guides included' }
          ].map((feature) => (
            <div key={feature.title} style={{
              padding: '24px',
              borderRadius: '12px',
              border: '1px solid #27272a',
              backgroundColor: '#09090b',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{feature.icon}</div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: '13px', color: '#71717a', margin: 0 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
