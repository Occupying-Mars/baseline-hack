"use client";

import { Github, Plus, Activity, AlertCircle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { TestMigrationButton } from "./test-migration-button";

interface Repository {
  _id: string;
  fullName: string;
  packageManager: string;
  isActive: boolean;
  lastChecked: number;
}

interface RepositoryGridProps {
  repositories: Repository[];
  onAddRepository?: () => void;
  accessToken?: string;
  userId?: string;
}

export function RepositoryGrid({ repositories, onAddRepository, accessToken, userId }: RepositoryGridProps) {
  const [scanningRepo, setScanningRepo] = useState<string | null>(null);

  const handleScanRepo = async (repo: Repository) => {
    if (!accessToken) return;
    
    setScanningRepo(repo._id);
    try {
      const response = await fetch("/api/repositories/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          repositoryId: repo._id,
          fullName: repo.fullName,
        }),
      });

      const result = await response.json();
      
      if (response.ok) {
        alert(result.message || "Scan completed!");
        window.location.reload(); // Refresh to show updated timestamp
      } else {
        alert(result.error || "Scan failed");
      }
    } catch (error) {
      console.error("Error scanning:", error);
      alert("Failed to scan repository");
    } finally {
      setScanningRepo(null);
    }
  };
  const formatLastChecked = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}d ago`;
    } else if (hours > 0) {
      return `${hours}h ago`;
    } else {
      return "Just now";
    }
  };

  const getHealthColor = (lastChecked: number) => {
    const now = Date.now();
    const diff = now - lastChecked;
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 24) {
      return "text-green-600";
    } else if (hours < 168) { // 1 week
      return "text-yellow-600";
    } else {
      return "text-red-600";
    }
  };

  return (
    <div style={{
      backgroundColor: '#09090b',
      border: '1px solid #27272a',
      borderRadius: '12px',
      padding: '24px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff' }}>Repositories</h2>
        <button 
          onClick={onAddRepository}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            fontSize: '13px',
            backgroundColor: '#ffffff',
            color: '#000000',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f5f5f5';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <Plus size={16} />
          <span>Add Repo</span>
        </button>
      </div>

      <div className="space-y-4">
        {repositories.map((repo) => (
          <div
            key={repo._id}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px',
              backgroundColor: '#000000',
              border: '1px solid #27272a',
              borderRadius: '12px',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#18181b';
              e.currentTarget.style.borderColor = '#3f3f46';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#000000';
              e.currentTarget.style.borderColor = '#27272a';
            }}
          >
            <div style={{ flexShrink: 0 }}>
              <Github size={20} style={{ color: '#71717a' }} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {repo.fullName}
                </p>
                {!repo.isActive && (
                  <AlertCircle size={16} style={{ color: '#f59e0b', flexShrink: 0 }} />
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: '#71717a' }}>
                <span>{repo.packageManager}</span>
                <span>•</span>
                <span style={{ color: getHealthColor(repo.lastChecked) }}>
                  {formatLastChecked(repo.lastChecked)}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleScanRepo(repo)}
                disabled={scanningRepo === repo._id}
                style={{
                  padding: '6px 12px',
                  border: '1px solid #27272a',
                  borderRadius: '8px',
                  backgroundColor: 'transparent',
                  color: '#e4e4e7',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: scanningRepo === repo._id ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease',
                  opacity: scanningRepo === repo._id ? 0.5 : 1
                }}
                onMouseEnter={(e) => {
                  if (scanningRepo !== repo._id) {
                    e.currentTarget.style.backgroundColor = '#18181b';
                    e.currentTarget.style.borderColor = '#3b82f6';
                    e.currentTarget.style.color = '#3b82f6';
                  }
                }}
                onMouseLeave={(e) => {
                  if (scanningRepo !== repo._id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderColor = '#27272a';
                    e.currentTarget.style.color = '#e4e4e7';
                  }
                }}
              >
                <RefreshCw 
                  size={14} 
                  className={scanningRepo === repo._id ? 'animate-spin' : ''}
                />
                <span>{scanningRepo === repo._id ? 'Scanning...' : 'Scan'}</span>
              </button>

              {accessToken && userId && (
                <TestMigrationButton
                  repositoryId={repo._id}
                  fullName={repo.fullName}
                  accessToken={accessToken}
                  userId={userId}
                />
              )}
              
              <Activity size={16} style={{ color: '#71717a' }} />
              <span style={{
                fontSize: '11px',
                padding: '4px 10px',
                borderRadius: '999px',
                backgroundColor: repo.isActive ? '#10b98110' : '#3f3f4610',
                color: repo.isActive ? '#10b981' : '#71717a',
                fontWeight: '500',
                border: `1px solid ${repo.isActive ? '#10b98130' : '#3f3f46'}`
              }}>
                {repo.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        ))}

        {repositories.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#71717a' }}>
            <Github size={48} style={{ margin: '0 auto 16px', opacity: 0.3, color: '#52525b' }} />
            <p style={{ fontSize: '14px', color: '#e4e4e7', marginBottom: '8px' }}>No repositories connected</p>
            <p style={{ fontSize: '12px', color: '#71717a' }}>Add a repository to start monitoring dependencies</p>
          </div>
        )}
      </div>
    </div>
  );
}
