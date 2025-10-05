import { Search, CheckCircle, Clock, XCircle, AlertTriangle, Bug } from "lucide-react";

interface Scan {
  _id: string;
  repositoryName: string;
  deprecatedFeaturesCount: number;
  affectedFilesCount: number;
  status: string;
  createdAt: number;
  updatedAt: number;
  confidenceScore: number;
  issueUrl?: string;
}

interface BaselineTimelineProps {
  scans: Scan[];
}

export function BaselineTimeline({ scans }: BaselineTimelineProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "scanning":
      case "analyzing":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "failed":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "issues_found":
        return <Bug className="h-5 w-5 text-orange-600" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "scanning":
      case "analyzing":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "issues_found":
        return "bg-orange-100 text-orange-800";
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
        <h2 className="text-lg font-semibold">Recent Baseline Scans</h2>
        <Search className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="space-y-4">
        {scans.slice(0, 5).map((scan) => (
          <div
            key={scan._id}
            className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
          >
            <div className="flex-shrink-0">
              {getStatusIcon(scan.status)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium text-foreground">
                  {scan.repositoryName}
                </p>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(scan.status)}`}>
                  {scan.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {scan.deprecatedFeaturesCount} deprecated features found
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(scan.createdAt)}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="text-right">
                <p className="text-sm font-medium">
                  {scan.confidenceScore}%
                </p>
                <p className="text-xs text-muted-foreground">confidence</p>
              </div>
              
              {scan.issueUrl && (
                <a
                  href={scan.issueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 text-muted-foreground hover:text-foreground"
                >
                  <Bug className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        ))}

        {scans.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No scans yet</p>
            <p className="text-sm">Connect a repository to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
