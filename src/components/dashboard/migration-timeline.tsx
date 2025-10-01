import { GitBranch, CheckCircle, Clock, XCircle, AlertTriangle } from "lucide-react";

interface Migration {
  _id: string;
  packageName: string;
  oldVersion: string;
  newVersion: string;
  status: string;
  createdAt: number;
  updatedAt: number;
  confidenceScore: number;
  prUrl?: string;
}

interface MigrationTimelineProps {
  migrations: Migration[];
}

export function MigrationTimeline({ migrations }: MigrationTimelineProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "merged":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "open":
      case "analyzing":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "failed":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "merged":
        return "bg-green-100 text-green-800";
      case "open":
      case "analyzing":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-card border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Recent Migrations</h2>
        <GitBranch className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="space-y-4">
        {migrations.slice(0, 5).map((migration) => (
          <div
            key={migration._id}
            className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
          >
            <div className="flex-shrink-0">
              {getStatusIcon(migration.status)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium text-foreground">
                  {migration.packageName}
                </p>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(migration.status)}`}>
                  {migration.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {migration.oldVersion} → {migration.newVersion}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(migration.createdAt)}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="text-right">
                <p className="text-sm font-medium">
                  {migration.confidenceScore}%
                </p>
                <p className="text-xs text-muted-foreground">confidence</p>
              </div>
              
              {migration.prUrl && (
                <a
                  href={migration.prUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 text-muted-foreground hover:text-foreground"
                >
                  <GitBranch className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        ))}

        {migrations.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No migrations yet</p>
            <p className="text-sm">Connect a repository to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
