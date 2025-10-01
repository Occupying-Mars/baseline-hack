import { GitBranch, ExternalLink, Calendar, TrendingUp } from "lucide-react";

interface Migration {
  _id: string;
  packageName: string;
  oldVersion: string;
  newVersion: string;
  status: string;
  createdAt: number;
  confidenceScore: number;
  prUrl?: string;
  affectedFilesCount: number;
  breakingChangesCount: number;
}

interface MigrationHistoryProps {
  migrations: Migration[];
}

export function MigrationHistory({ migrations }: MigrationHistoryProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "merged":
        return "bg-green-100 text-green-800 border-green-200";
      case "open":
      case "analyzing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="bg-card border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Migration History</h2>
        <TrendingUp className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Package
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Version
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Status
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Confidence
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Impact
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Date
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {migrations.map((migration) => (
              <tr key={migration._id} className="border-b hover:bg-muted/50">
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <GitBranch className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {migration.packageName}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-sm text-muted-foreground">
                    {migration.oldVersion} → {migration.newVersion}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(migration.status)}`}>
                    {migration.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-sm font-medium ${getConfidenceColor(migration.confidenceScore)}`}>
                    {migration.confidenceScore}%
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="text-sm text-muted-foreground">
                    <div>{migration.affectedFilesCount} files</div>
                    <div>{migration.breakingChangesCount} changes</div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(migration.createdAt)}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    {migration.prUrl && (
                      <a
                        href={migration.prUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-muted-foreground hover:text-foreground"
                        title="View PR"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {migrations.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <GitBranch className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No migrations yet</p>
            <p className="text-sm">Your migration history will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
