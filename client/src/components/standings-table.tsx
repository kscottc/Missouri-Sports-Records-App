import { ArrowUpDown, ArrowUp, ArrowDown, Download, Loader2, AlertCircle } from "lucide-react";
import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { SchoolStanding } from "@shared/schema";

type SortField = "schoolName" | "wins" | "losses" | "winPercentage" | "confWins" | "confLosses" | "confWinPct" | "pointsFor" | "pointsAgainst" | "ppg" | "oppg";
type SortDirection = "asc" | "desc";

interface StandingsTableProps {
  standings: SchoolStanding[];
  isLoading?: boolean;
  error?: string | null;
  title?: string;
  onExport?: () => void;
}

export function StandingsTable({ 
  standings, 
  isLoading, 
  error,
  title = "Standings",
  onExport 
}: StandingsTableProps) {
  const [sortField, setSortField] = useState<SortField>("winPercentage");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const sortedStandings = useMemo(() => {
    return [...standings].sort((a, b) => {
      let aVal: number | string;
      let bVal: number | string;
      
      if (sortField === "confWins") {
        aVal = a.conferenceRecord?.wins ?? 0;
        bVal = b.conferenceRecord?.wins ?? 0;
      } else if (sortField === "confLosses") {
        aVal = a.conferenceRecord?.losses ?? 0;
        bVal = b.conferenceRecord?.losses ?? 0;
      } else if (sortField === "confWinPct") {
        const aTotal = (a.conferenceRecord?.wins ?? 0) + (a.conferenceRecord?.losses ?? 0);
        const bTotal = (b.conferenceRecord?.wins ?? 0) + (b.conferenceRecord?.losses ?? 0);
        aVal = aTotal > 0 ? (a.conferenceRecord?.wins ?? 0) / aTotal : 0;
        bVal = bTotal > 0 ? (b.conferenceRecord?.wins ?? 0) / bTotal : 0;
      } else {
        aVal = a[sortField];
        bVal = b[sortField];
      }
      
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc" 
          ? aVal.localeCompare(bVal) 
          : bVal.localeCompare(aVal);
      }
      
      const aNum = Number(aVal) || 0;
      const bNum = Number(bVal) || 0;
      return sortDirection === "asc" ? aNum - bNum : bNum - aNum;
    });
  }, [standings, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />;
    }
    return sortDirection === "asc" 
      ? <ArrowUp className="h-3 w-3 ml-1" />
      : <ArrowDown className="h-3 w-3 ml-1" />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-9 w-24" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h3 className="font-semibold text-lg mb-2">Error Loading Standings</h3>
          <p className="text-muted-foreground max-w-md">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (standings.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <ArrowUpDown className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-2">No Standings Data</h3>
          <p className="text-muted-foreground max-w-md">
            Add schools to your list and fetch their standings to see data here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <CardTitle className="text-lg">{title}</CardTitle>
        {onExport && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onExport}
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead className="min-w-[180px]">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("schoolName")}
                    data-testid="sort-school"
                  >
                    School
                    <SortIcon field="schoolName" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("wins")}
                    data-testid="sort-wins"
                  >
                    W
                    <SortIcon field="wins" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("losses")}
                    data-testid="sort-losses"
                  >
                    L
                    <SortIcon field="losses" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("winPercentage")}
                    data-testid="sort-pct"
                  >
                    PCT
                    <SortIcon field="winPercentage" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("confWins")}
                    data-testid="sort-conf-wins"
                  >
                    Conf W
                    <SortIcon field="confWins" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("confLosses")}
                    data-testid="sort-conf-losses"
                  >
                    Conf L
                    <SortIcon field="confLosses" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("confWinPct")}
                    data-testid="sort-conf-pct"
                  >
                    Conf %
                    <SortIcon field="confWinPct" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("pointsFor")}
                    data-testid="sort-pf"
                  >
                    PF
                    <SortIcon field="pointsFor" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("pointsAgainst")}
                    data-testid="sort-pa"
                  >
                    PA
                    <SortIcon field="pointsAgainst" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("ppg")}
                    data-testid="sort-ppg"
                  >
                    PPG
                    <SortIcon field="ppg" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="p-0 h-auto font-medium hover:bg-transparent"
                    onClick={() => handleSort("oppg")}
                    data-testid="sort-oppg"
                  >
                    OPPG
                    <SortIcon field="oppg" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedStandings.map((standing, index) => (
                <TableRow 
                  key={standing.schoolId}
                  data-testid={`standing-row-${standing.schoolId}`}
                >
                  <TableCell className="text-center font-bold text-muted-foreground">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {standing.logoUrl && (
                        <img 
                          src={standing.logoUrl} 
                          alt="" 
                          className="h-6 w-6 rounded-sm object-contain flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium truncate">{standing.schoolName}</p>
                        {standing.city && (
                          <p className="text-xs text-muted-foreground">{standing.city}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {standing.wins}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {standing.losses}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums font-medium">
                    {standing.winPercentage.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {standing.conferenceRecord?.wins ?? 0}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {standing.conferenceRecord?.losses ?? 0}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {(() => {
                      const wins = standing.conferenceRecord?.wins ?? 0;
                      const losses = standing.conferenceRecord?.losses ?? 0;
                      const total = wins + losses;
                      return total > 0 ? ((wins / total) * 100).toFixed(1) + "%" : "-";
                    })()}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {standing.pointsFor}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {standing.pointsAgainst}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {standing.ppg.toFixed(1)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {standing.oppg.toFixed(1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
