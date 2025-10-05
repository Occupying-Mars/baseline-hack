import { Search, ExternalLink, Calendar, TrendingUp, Bug } from "lucide-react";

interface Scan {
  _id: string;
  repositoryName: string;
  deprecatedFeaturesCount: number;
  affectedFilesCount: number;
  status: string;
  createdAt: number;
  confidenceScore: number;
  issueUrl?: string;
}

interface BaselineHistoryProps {
  scans: Scan[];
}

export function BaselineHistory({ scans }: BaselineHistoryProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "scanning":
      case "analyzing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      case "issues_found":
        return "bg-orange-100 text-orange-800 border-orange-200";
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
        <h2 className="text-lg font-semibold">Baseline Scan History</h2>
        <TrendingUp className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Repository
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                Issues Found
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
            {scans.map((scan) => (
              <tr key={scan._id} className="border-b hover:bg-muted/50">
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {scan.repositoryName}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-sm text-muted-foreground">
                    {scan.deprecatedFeaturesCount} features
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(scan.status)}`}>
                    {scan.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-sm font-medium ${getConfidenceColor(scan.confidenceScore)}`}>
                    {scan.confidenceScore}%
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="text-sm text-muted-foreground">
                    <div>{scan.affectedFilesCount} files</div>
                    <div>{scan.deprecatedFeaturesCount} issues</div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(scan.createdAt)}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    {scan.issueUrl && (
                      <a
                        href={scan.issueUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-muted-foreground hover:text-foreground"
                        title="View Issue"
                      >
                        <Bug className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {scans.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Search className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No scans yet</p>
            <p className="text-sm">Your baseline scan history will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
