"use client";

import { signIn } from "@/lib/auth-client";
import { Github, Zap } from "lucide-react";

export default function LoginPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#000000',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background gradient */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <div style={{
        maxWidth: '420px',
        width: '100%',
        padding: '20px',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            margin: '0 auto 24px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(139, 92, 246, 0.3)'
          }}>
            <Zap size={32} style={{ color: 'white' }} />
          </div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#ffffff',
            marginBottom: '8px',
            letterSpacing: '-0.02em'
          }}>
            DepSync
          </h1>
          <p style={{
            fontSize: '15px',
            color: '#a1a1aa'
          }}>
            Automated Dependency Migration
          </p>
        </div>

        {/* Login Card */}
        <div style={{
          backgroundColor: '#09090b',
          border: '1px solid #27272a',
          borderRadius: '16px',
          padding: '32px'
        }}>
          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '8px'
            }}>
              Sign in to continue
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#71717a'
            }}>
              Connect your GitHub account to get started
            </p>
          </div>

          <button
            onClick={() => signIn.social("github")}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              padding: '14px 24px',
              fontSize: '15px',
              fontWeight: '600',
              color: '#000000',
              backgroundColor: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              marginBottom: '24px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f5f5f5';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 255, 255, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <Github size={20} />
            <span>Continue with GitHub</span>
          </button>

          <p style={{
            fontSize: '12px',
            color: '#52525b',
            textAlign: 'center',
            lineHeight: '1.5'
          }}>
            By signing in, you agree to our Terms of Service and Privacy Policy.
            DepSync will only access repositories you explicitly select.
          </p>
        </div>

        <p style={{
          fontSize: '13px',
          color: '#71717a',
          textAlign: 'center',
          marginTop: '32px'
        }}>
          Automate dependency migrations with AI-powered code analysis
        </p>
      </div>
    </div>
  );
}
