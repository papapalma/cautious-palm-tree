import { Anomaly } from '../types/anomaly';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Eye, AlertTriangle, Clock } from 'lucide-react';
import { getSeverityColor, getStatusColor, formatCategoryName, getCategoryIcon } from '../utils/anomalyApi';
import { formatDistanceToNow } from 'date-fns';

interface AnomalyTableProps {
  anomalies: Anomaly[];
  isLoading?: boolean;
  onViewDetails: (anomaly: Anomaly) => void;
}

export default function AnomalyTable({ anomalies, isLoading, onViewDetails }: AnomalyTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="animate-pulse">
            <div className="h-6 bg-muted rounded w-32 mb-2"></div>
            <div className="h-4 bg-muted rounded w-48"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse flex gap-4 p-4 border border-border rounded-lg">
                <div className="h-12 bg-muted rounded flex-1"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (anomalies.length === 0) {
    return (
      <Card>
        <CardContent className="py-16">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <AlertTriangle className="size-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-semibold mb-2">No Anomalies Found</h3>
              <p className="text-muted-foreground max-w-md">
                No data quality issues detected. Try adjusting your filters or wait for the next detection scan.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden lg:block">
        <Card>
          <CardHeader>
            <CardTitle>Detected Anomalies</CardTitle>
            <CardDescription>
              Showing {anomalies.length} {anomalies.length === 1 ? 'anomaly' : 'anomalies'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Severity</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Detected</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {anomalies.map((anomaly) => (
                  <TableRow
                    key={anomaly.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => onViewDetails(anomaly)}
                  >
                    <TableCell>
                      <Badge className={getSeverityColor(anomaly.severity)}>
                        {anomaly.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{getCategoryIcon(anomaly.category)}</span>
                        <span className="text-sm">{formatCategoryName(anomaly.category)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-md">
                        <p className="text-sm truncate">{anomaly.description}</p>
                        {anomaly.occurrence_count > 1 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {anomaly.occurrence_count} occurrences
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono text-muted-foreground">
                        {anomaly.entity_identifier || 'N/A'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(anomaly.status)}>
                        {anomaly.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {formatDistanceToNow(new Date(anomaly.detected_at), { addSuffix: true })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDetails(anomaly);
                        }}
                      >
                        <Eye className="size-4 mr-2" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Mobile/Tablet Card View */}
      <div className="lg:hidden space-y-3">
        <Card>
          <CardHeader>
            <CardTitle>Detected Anomalies</CardTitle>
            <CardDescription>
              {anomalies.length} {anomalies.length === 1 ? 'anomaly' : 'anomalies'} found
            </CardDescription>
          </CardHeader>
        </Card>

        {anomalies.map((anomaly) => (
          <Card
            key={anomaly.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onViewDetails(anomaly)}
          >
            <CardContent className="pt-6">
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge className={getSeverityColor(anomaly.severity)}>
                      {anomaly.severity}
                    </Badge>
                    <Badge variant="outline" className={getStatusColor(anomaly.status)}>
                      {anomaly.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>

                {/* Category */}
                <div className="flex items-center gap-2 text-sm">
                  <span>{getCategoryIcon(anomaly.category)}</span>
                  <span className="font-medium">{formatCategoryName(anomaly.category)}</span>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {anomaly.description}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                  <div className="flex items-center gap-1">
                    <Clock className="size-3" />
                    {formatDistanceToNow(new Date(anomaly.detected_at), { addSuffix: true })}
                  </div>
                  {anomaly.entity_identifier && (
                    <span className="font-mono">{anomaly.entity_identifier}</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
