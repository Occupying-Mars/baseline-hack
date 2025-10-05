"use client";

import { useState } from "react";
import { Search, Loader2 } from "lucide-react";

interface TestScanButtonProps {
  repositoryId: string;
  fullName: string;
  accessToken: string;
  userId: string;
}

export function TestScanButton({ 
  repositoryId, 
  fullName, 
  accessToken,
  userId 
}: TestScanButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleTriggerScan = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/repositories/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          repositoryId,
          fullName,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        if (result.hasDeprecatedFeatures) {
          alert(`✅ Scan Complete!\n\nFound ${result.deprecatedFeaturesCount} deprecated features in ${result.affectedFilesCount} files.\n\nConfidence: ${result.confidenceScore}%\n\nIssue created: ${result.issueUrl ? 'Yes' : 'No'}`);
          if (result.issueUrl) {
            window.open(result.issueUrl, '_blank');
          }
        } else {
          alert(`✅ Scan Complete!\n\nNo deprecated web features detected.\nRepository is using modern web standards.`);
        }
        setIsOpen(false);
        window.location.reload(); // Refresh to show updated data
      } else {
        alert(`❌ Scan Failed: ${result.error}`);
      }
    } catch (error: any) {
      console.error("Scan error:", error);
      alert(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          padding: '6px 12px',
          border: '1px solid #8b5cf6',
          borderRadius: '8px',
          backgroundColor: '#8b5cf615',
          color: '#a78bfa',
          fontSize: '12px',
          fontWeight: '500',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          transition: 'all 0.15s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#8b5cf625';
          e.currentTarget.style.borderColor = '#a78bfa';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#8b5cf615';
          e.currentTarget.style.borderColor = '#8b5cf6';
        }}
      >
        <Search size={14} />
        <span>Test Scan</span>
      </button>
    );
  }

  return (
    <div 
      style={{
        position: 'absolute',
        right: '16px',
        top: '100%',
        marginTop: '8px',
        backgroundColor: '#09090b',
        border: '1px solid #27272a',
        borderRadius: '12px',
        padding: '20px',
        width: '320px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        zIndex: 100
      }}
    >
      <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
        Test Baseline Scan
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ 
          padding: '12px', 
          backgroundColor: '#18181b', 
          borderRadius: '8px', 
          border: '1px solid #27272a' 
        }}>
          <p style={{ fontSize: '13px', color: '#a1a1aa', marginBottom: '8px' }}>
            This will scan the repository for deprecated web features using Google's Baseline tooling.
          </p>
          <p style={{ fontSize: '12px', color: '#71717a' }}>
            Repository: <strong style={{ color: '#ffffff' }}>{fullName}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <button
            onClick={() => setIsOpen(false)}
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #27272a',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#e4e4e7',
              fontSize: '13px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleTriggerScan}
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: loading ? '#3f3f46' : '#8b5cf6',
              color: 'white',
              fontSize: '13px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Search size={14} />
                <span>Start Scan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

