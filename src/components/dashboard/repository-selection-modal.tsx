"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Search, Check, Loader2, Github } from "lucide-react";

interface Repository {
  id: number;
  fullName: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  defaultBranch: string;
  stargazersCount: number;
  private: boolean;
  installationId?: number;
}

interface RepositorySelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  accessToken: string;
  userId: string;
  onRepositoryConnected: () => void;
}

export function RepositorySelectionModal({
  isOpen,
  onClose,
  accessToken,
  userId,
  onRepositoryConnected,
}: RepositorySelectionModalProps) {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRepos, setSelectedRepos] = useState<Set<number>>(new Set());
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchRepositories();
    }
  }, [isOpen]);

  const fetchRepositories = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/repositories/list", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch repositories");
      }

      const data = await response.json();
      console.log("Fetched repositories:", data.repositories?.length || 0, "repos");
      setRepositories(data.repositories || []);
    } catch (error) {
      console.error("Error fetching repositories:", error);
      alert("Failed to fetch repositories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleRepository = (repoId: number) => {
    const newSelected = new Set(selectedRepos);
    if (newSelected.has(repoId)) {
      newSelected.delete(repoId);
    } else {
      newSelected.add(repoId);
    }
    setSelectedRepos(newSelected);
  };

  const connectRepositories = async () => {
    if (selectedRepos.size === 0) return;

    setConnecting(true);
    const reposToConnect = repositories.filter(r => selectedRepos.has(r.id));
    let successCount = 0;
    let failedRepos: string[] = [];
    let isLocalDev = false;

    try {
      for (const repo of reposToConnect) {
        try {
          const response = await fetch("/api/repositories/connect", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              repositoryId: repo.id,
              userId,
              fullName: repo.fullName,
              defaultBranch: repo.defaultBranch,
              installationId: repo.installationId,
            }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Failed to connect");
          }

          const result = await response.json();
          if (result.isLocalDevelopment) {
            isLocalDev = true;
          }

          successCount++;
        } catch (error: any) {
          console.error(`Error connecting ${repo.fullName}:`, error);
          failedRepos.push(`${repo.fullName}: ${error.message}`);
        }
      }

      if (successCount > 0) {
        onRepositoryConnected();
      }

      if (successCount > 0 && failedRepos.length === 0) {
        let message = `Successfully connected ${successCount} ${successCount === 1 ? 'repository' : 'repositories'}!`;
        if (isLocalDev) {
          message += "\n\n⚠️ Note: Webhooks are disabled in local development. To test webhooks, deploy to a public URL or use ngrok.";
        }
        alert(message);
      } else if (failedRepos.length > 0) {
        alert(
          `Connected ${successCount} repositories.\n\nFailed to connect:\n${failedRepos.join("\n")}\n\nNote: Repositories must have a package manager file (package.json, requirements.txt, go.mod, etc.)`
        );
      }

      setSelectedRepos(new Set());
      onClose();
    } catch (error) {
      console.error("Error connecting repositories:", error);
      alert("Failed to connect repositories. Please try again.");
    } finally {
      setConnecting(false);
    }
  };

  const filteredRepos = repositories.filter(
    (repo) =>
      repo.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repo.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      console.log("Modal opened, repos loaded:", repositories.length);
      console.log("First repo:", repositories[0]);
      console.log("Filtered repos:", filteredRepos.length);
    }
  }, [isOpen, repositories, filteredRepos]);

  if (!isOpen) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0,
        zIndex: 999999,
        backgroundColor: 'rgba(0, 0, 0, 0.7)'
      }}
      onClick={onClose}
    >
      {/* Modal Container */}
      <div 
        className="relative w-full max-w-4xl max-h-[85vh] flex flex-col"
        style={{
          backgroundColor: '#09090b',
          borderRadius: '16px',
          border: '1px solid #27272a',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between px-8 py-6"
          style={{ 
            borderBottom: '1px solid #27272a',
            backgroundColor: '#09090b'
          }}
        >
          <div>
            <h2 style={{ 
              fontSize: '24px', 
              fontWeight: '600', 
              color: '#ffffff',
              margin: 0,
              marginBottom: '4px',
              letterSpacing: '-0.01em'
            }}>
              Connect Repositories
            </h2>
            <p style={{ 
              fontSize: '14px', 
              color: '#a1a1aa',
              margin: 0
            }}>
              Select repositories to monitor for dependency updates
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '8px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#71717a',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#18181b';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#71717a';
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div 
          style={{ 
            padding: '16px 32px',
            borderBottom: '1px solid #27272a',
            backgroundColor: '#000000'
          }}
        >
          <div style={{ position: 'relative' }}>
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '14px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: '#71717a'
              }} 
            />
            <input
              type="text"
              placeholder="Search repositories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                paddingLeft: '44px',
                paddingRight: '16px',
                paddingTop: '12px',
                paddingBottom: '12px',
                border: '1px solid #27272a',
                borderRadius: '10px',
                backgroundColor: '#18181b',
                color: '#ffffff',
                fontSize: '15px',
                outline: 'none',
                transition: 'all 0.15s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.backgroundColor = '#09090b';
                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#27272a';
                e.target.style.backgroundColor = '#18181b';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        {/* Repository List */}
        <div 
          style={{ 
            flex: 1, 
            overflowY: 'auto', 
            padding: '24px 32px',
            backgroundColor: '#09090b'
          }}
        >
          <p style={{ 
            fontSize: '13px', 
            color: '#71717a', 
            fontWeight: '500',
            marginBottom: '16px'
          }}>
            {filteredRepos.length} of {repositories.length} repositories
          </p>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0' }}>
              <Loader2 size={32} className="animate-spin" style={{ color: '#3b82f6' }} />
            </div>
          ) : filteredRepos.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#71717a' }}>
              <Github size={48} style={{ margin: '0 auto 16px', opacity: 0.3, color: '#52525b' }} />
              <p style={{ margin: 0, fontSize: '15px', color: '#e4e4e7' }}>No repositories found</p>
              <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#71717a' }}>
                {searchTerm ? "Try a different search term" : "Install the GitHub App to grant access to repositories"}
              </p>
              {!searchTerm && (
                <a
                  href={process.env.NEXT_PUBLIC_GITHUB_APP_INSTALL_URL || "https://github.com/apps/depsync/installations/new"}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-block',
                    marginTop: '16px',
                    padding: '10px 16px',
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
                >
                  Install GitHub App
                </a>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredRepos.map((repo) => (
                <div
                  key={repo.id}
                  onClick={() => toggleRepository(repo.id)}
                  style={{
                    padding: '18px 20px',
                    border: selectedRepos.has(repo.id) ? '2px solid #3b82f6' : '1px solid #27272a',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    backgroundColor: selectedRepos.has(repo.id) ? '#1e3a8a15' : '#000000',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!selectedRepos.has(repo.id)) {
                      e.currentTarget.style.borderColor = '#3f3f46';
                      e.currentTarget.style.backgroundColor = '#18181b';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!selectedRepos.has(repo.id)) {
                      e.currentTarget.style.borderColor = '#27272a';
                      e.currentTarget.style.backgroundColor = '#000000';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <Github size={18} style={{ color: '#71717a', flexShrink: 0 }} />
                        <span style={{ 
                          fontWeight: '600', 
                          fontSize: '15px',
                          color: '#ffffff',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {repo.fullName}
                        </span>
                        {repo.private && (
                          <span style={{
                            fontSize: '11px',
                            padding: '2px 8px',
                            backgroundColor: '#713f1220',
                            color: '#fbbf24',
                            borderRadius: '6px',
                            fontWeight: '500',
                            border: '1px solid #713f1240'
                          }}>
                            Private
                          </span>
                        )}
                      </div>
                      {repo.description && (
                        <p style={{ 
                          fontSize: '13px', 
                          color: '#a1a1aa',
                          marginBottom: '8px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical'
                        }}>
                          {repo.description}
                        </p>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#71717a' }}>
                        {repo.language && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></span>
                            <span>{repo.language}</span>
                          </span>
                        )}
                        {repo.stargazersCount > 0 && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>⭐</span>
                            <span>{repo.stargazersCount}</span>
                          </span>
                        )}
                        <span>{repo.defaultBranch}</span>
                      </div>
                    </div>
                    <div
                      style={{
                        flexShrink: 0,
                        marginLeft: '16px',
                        width: '22px',
                        height: '22px',
                        borderRadius: '6px',
                        border: selectedRepos.has(repo.id) ? '2px solid #3b82f6' : '2px solid #3f3f46',
                        backgroundColor: selectedRepos.has(repo.id) ? '#3b82f6' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {selectedRepos.has(repo.id) && (
                        <Check size={14} style={{ color: 'white', fontWeight: 'bold' }} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div 
          style={{ 
            padding: '20px 32px',
            borderTop: '1px solid #27272a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#000000'
          }}
        >
          <p style={{ 
            fontSize: '14px', 
            color: '#a1a1aa', 
            fontWeight: '500',
            margin: 0
          }}>
            {selectedRepos.size} {selectedRepos.size === 1 ? "repository" : "repositories"} selected
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={onClose}
              disabled={connecting}
              style={{
                padding: '10px 20px',
                border: '1px solid #27272a',
                borderRadius: '10px',
                backgroundColor: 'transparent',
                color: '#e4e4e7',
                fontSize: '14px',
                fontWeight: '500',
                cursor: connecting ? 'not-allowed' : 'pointer',
                opacity: connecting ? 0.5 : 1,
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => !connecting && (e.currentTarget.style.backgroundColor = '#18181b')}
              onMouseLeave={(e) => !connecting && (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              Cancel
            </button>
            <button
              onClick={connectRepositories}
              disabled={selectedRepos.size === 0 || connecting}
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '10px',
                backgroundColor: selectedRepos.size === 0 || connecting ? '#3f3f46' : '#ffffff',
                color: selectedRepos.size === 0 || connecting ? '#71717a' : '#000000',
                fontSize: '14px',
                fontWeight: '600',
                cursor: selectedRepos.size === 0 || connecting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s ease',
                boxShadow: selectedRepos.size === 0 || connecting ? 'none' : '0 1px 2px rgba(255,255,255,0.1)'
              }}
              onMouseEnter={(e) => {
                if (selectedRepos.size > 0 && !connecting) {
                  e.currentTarget.style.backgroundColor = '#f5f5f5';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedRepos.size > 0 && !connecting) {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              {connecting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <span>Connect {selectedRepos.size > 0 ? `${selectedRepos.size} ` : ""}Repositories</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render to body using portal
  return typeof document !== 'undefined' 
    ? createPortal(modalContent, document.body)
    : null;
}

