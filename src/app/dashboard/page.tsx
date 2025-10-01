"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { MigrationTimeline } from "@/components/dashboard/migration-timeline";
import { RepositoryGrid } from "@/components/dashboard/repository-grid";
import { MigrationHistory } from "@/components/dashboard/migration-history";
import { RepositorySelectionModal } from "@/components/dashboard/repository-selection-modal";
import { EmptyState } from "@/components/dashboard/empty-state";

function DashboardContent() {
  const [user, setUser] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [showRepoModal, setShowRepoModal] = useState(false);
  const [repositories, setRepositories] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [recentMigrations, setRecentMigrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();

  const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

  useEffect(() => {
    async function initializeUser() {
      try {
        const sessionParam = searchParams.get("session");
        if (sessionParam) {
          const sessionData = JSON.parse(sessionParam);
          setUser(sessionData.user);
          localStorage.setItem("user", JSON.stringify(sessionData.user));

          const convexUserId = await convex.mutation(api.users.create, {
            githubId: sessionData.user.id,
            githubUsername: sessionData.user.githubUsername,
            email: sessionData.user.email || "",
            githubAccessToken: sessionData.user.githubAccessToken,
            preferences: {
              notificationEmail: sessionData.user.email || "",
              autoMergeSafePRs: false,
              reviewersToTag: [],
            },
          });
          setUserId(convexUserId);
          localStorage.setItem("userId", convexUserId);

          window.history.replaceState({}, "", "/dashboard");
        } else {
          const storedUser = localStorage.getItem("user");
          const storedUserId = localStorage.getItem("userId");
          if (storedUser && storedUserId) {
            setUser(JSON.parse(storedUser));
            setUserId(storedUserId);
          } else {
            window.location.href = "/auth/login";
            return;
          }
        }
      } catch (error) {
        console.error("Error initializing user:", error);
      } finally {
        setLoading(false);
      }
    }

    initializeUser();
  }, [searchParams]);

  useEffect(() => {
    async function fetchData() {
      if (!userId) return;

      try {
        const [repos, stats, migrations] = await Promise.all([
          convex.query(api.repositories.getByUser, { userId: userId as any }),
          convex.query(api.migrations.getDashboardStats, { userId: userId as any }),
          convex.query(api.migrations.getByUser, { userId: userId as any }),
        ]);

        setRepositories(repos || []);
        setDashboardStats(stats);
        setRecentMigrations(migrations || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }

    fetchData();
  }, [userId]);

  const handleRepositoryConnected = async () => {
    console.log("Repository connected! Refreshing data...");
    if (userId) {
      const repos = await convex.query(api.repositories.getByUser, { userId: userId as any });
      setRepositories(repos || []);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const hasRepositories = repositories && repositories.length > 0;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#000000' }}>
      <DashboardHeader user={user} />

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 20px' }}>
        {!hasRepositories ? (
          <EmptyState onAddRepository={() => {
            console.log("EmptyState button clicked, setting showRepoModal to true");
            setShowRepoModal(true);
          }} />
        ) : (
          <>
            {dashboardStats && <StatsCards stats={dashboardStats} />}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
              <div className="lg:col-span-2">
                <MigrationTimeline migrations={recentMigrations || []} />
              </div>

              <div className="lg:col-span-1">
                <RepositoryGrid
                  repositories={repositories || []}
                  onAddRepository={() => setShowRepoModal(true)}
                  accessToken={user.githubAccessToken}
                  userId={userId || ""}
                />
              </div>
            </div>

            <div className="mt-8">
              <MigrationHistory migrations={recentMigrations || []} />
            </div>
          </>
        )}
      </main>

      {user && userId && (
        <RepositorySelectionModal
          isOpen={showRepoModal}
          onClose={() => {
            console.log("Closing modal");
            setShowRepoModal(false);
          }}
          accessToken={user.githubAccessToken}
          userId={userId}
          onRepositoryConnected={handleRepositoryConnected}
        />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>}>
      <DashboardContent />
    </Suspense>
  );
}
