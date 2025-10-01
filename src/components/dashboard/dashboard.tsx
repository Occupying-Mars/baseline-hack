"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useSession } from "@/lib/auth-client";
import { DashboardHeader } from "./dashboard-header";
import { StatsCards } from "./stats-cards";
import { MigrationTimeline } from "./migration-timeline";
import { RepositoryGrid } from "./repository-grid";
import { MigrationHistory } from "./migration-history";

export function Dashboard() {
  const { data: session } = useSession();
  
  const dashboardStats = useQuery(api.migrations.getDashboardStats, 
    session?.user ? { userId: session.user.id as any } : "skip"
  );

  const repositories = useQuery(api.repositories.getByUser,
    session?.user ? { userId: session.user.id as any } : "skip"
  );

  const recentMigrations = useQuery(api.migrations.getByUser,
    session?.user ? { userId: session.user.id as any } : "skip"
  );

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={session.user} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        {dashboardStats && (
          <StatsCards stats={dashboardStats} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Migration Timeline */}
          <div className="lg:col-span-2">
            <MigrationTimeline migrations={recentMigrations || []} />
          </div>

          {/* Repository Grid */}
          <div className="lg:col-span-1">
            <RepositoryGrid repositories={repositories || []} />
          </div>
        </div>

        {/* Migration History */}
        <div className="mt-8">
          <MigrationHistory migrations={recentMigrations || []} />
        </div>
      </main>
    </div>
  );
}
