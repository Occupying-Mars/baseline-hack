"use client";

import { useState } from "react";
import { Rocket, Loader2 } from "lucide-react";

interface TestMigrationButtonProps {
  repositoryId: string;
  fullName: string;
  accessToken: string;
  userId: string;
}

export function TestMigrationButton({ 
  repositoryId, 
  fullName, 
  accessToken,
  userId 
}: TestMigrationButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [packageName, setPackageName] = useState("next");
  const [oldVersion, setOldVersion] = useState("13.0.0");
  const [newVersion, setNewVersion] = useState("14.0.0");

  const handleTriggerMigration = async () => {
    if (!packageName || !oldVersion || !newVersion) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/migrations/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          repositoryId,
          userId,
          fullName,
          packageName,
          oldVersion,
          newVersion,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert(`✅ Success!\n\nPR Created: ${result.prUrl}\n\nStats:\n- Breaking Changes: ${result.stats.breakingChanges}\n- Affected Files: ${result.stats.affectedFiles}\n- Confidence: ${result.stats.confidenceScore}%`);
        window.open(result.prUrl, '_blank');
        setIsOpen(false);
      } else {
        alert(`❌ Failed: ${result.error}`);
      }
    } catch (error: any) {
      console.error("Migration error:", error);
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
        <Rocket size={14} />
        <span>Test Migration</span>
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
        Test Migration
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '6px' }}>
            Package Name
          </label>
          <input
            type="text"
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            placeholder="e.g., next"
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #27272a',
              borderRadius: '8px',
              backgroundColor: '#18181b',
              color: '#ffffff',
              fontSize: '13px',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '6px' }}>
              Old Version
            </label>
            <input
              type="text"
              value={oldVersion}
              onChange={(e) => setOldVersion(e.target.value)}
              placeholder="13.0.0"
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #27272a',
                borderRadius: '8px',
                backgroundColor: '#18181b',
                color: '#ffffff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '6px' }}>
              New Version
            </label>
            <input
              type="text"
              value={newVersion}
              onChange={(e) => setNewVersion(e.target.value)}
              placeholder="14.0.0"
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #27272a',
                borderRadius: '8px',
                backgroundColor: '#18181b',
                color: '#ffffff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>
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
            onClick={handleTriggerMigration}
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
                <span>Creating PR...</span>
              </>
            ) : (
              <>
                <Rocket size={14} />
                <span>Generate PR</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

