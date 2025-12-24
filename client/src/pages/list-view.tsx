import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { 
  ArrowLeft, 
  Edit2, 
  Trash2, 
  RefreshCw, 
  Loader2, 
  Settings,
  TrendingUp,
  List as ListIcon,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StandingsTable } from "@/components/standings-table";
import { SportFilters } from "@/components/sport-filters";
import { SchoolSearch } from "@/components/school-search";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getSportDisplayName, getSportById, getGendersForSport, getSportIdByNameAndGender } from "@/lib/constants";
import type { SchoolList, SchoolStanding, SchoolSearchResult } from "@shared/schema";

export default function ListView() {
  const [, params] = useRoute("/list/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const listId = params?.id;

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSportName, setEditSportName] = useState("");
  const [editGender, setEditGender] = useState("");
  const [editLevel, setEditLevel] = useState("");
  const [editSeason, setEditSeason] = useState("");
  const [editSchools, setEditSchools] = useState<SchoolSearchResult[]>([]);

  const { data: list, isLoading: listLoading, error: listError } = useQuery<SchoolList>({
    queryKey: ["/api/lists", listId],
    enabled: !!listId,
  });

  const { 
    data: standings, 
    isLoading: standingsLoading, 
    error: standingsError,
    refetch: refetchStandings,
    isFetching: standingsFetching
  } = useQuery<SchoolStanding[]>({
    queryKey: ["/api/lists", listId, "standings"],
    enabled: !!listId,
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      const sportId = getSportIdByNameAndGender(editSportName, editGender);
      if (!sportId) throw new Error("Invalid sport selection");
      
      const data = {
        name: editName,
        description: editDescription || undefined,
        sportId,
        level: editLevel,
        season: editSeason,
        schoolIds: editSchools.map(s => s.id),
      };
      
      const response = await apiRequest("PATCH", `/api/lists/${listId}`, data);
      return response.json() as Promise<SchoolList>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lists", listId] });
      queryClient.invalidateQueries({ queryKey: ["/api/lists", listId, "standings"] });
      setEditDialogOpen(false);
      toast({
        title: "List Updated",
        description: "Your changes have been saved.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update list",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/lists/${listId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
      toast({
        title: "List Deleted",
        description: "The list has been deleted.",
      });
      navigate("/");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete list",
        variant: "destructive",
      });
    },
  });

  const openEditDialog = () => {
    if (!list) return;
    const sport = getSportById(list.sportId);
    setEditName(list.name);
    setEditDescription(list.description || "");
    setEditSportName(sport?.name || "Basketball");
    setEditGender(sport?.gender || "Boys");
    setEditLevel(list.level);
    setEditSeason(list.season);
    setEditSchools((list.schoolIds as number[]).map(id => ({ 
      id, 
      name: standings?.find(s => s.schoolId === id)?.schoolName || `School ${id}`,
      city: standings?.find(s => s.schoolId === id)?.city,
      logoUrl: standings?.find(s => s.schoolId === id)?.logoUrl,
    })));
    setEditDialogOpen(true);
  };

  const handleExport = () => {
    if (!standings || !list) return;
    
    const headers = ["Rank", "School", "City", "W", "L", "PCT", "PF", "PA", "PPG", "OPPG"];
    const rows = standings.map((s, i) => [
      i + 1,
      s.schoolName,
      s.city || "",
      s.wins,
      s.losses,
      `${s.winPercentage.toFixed(1)}%`,
      s.pointsFor,
      s.pointsAgainst,
      s.ppg.toFixed(1),
      s.oppg.toFixed(1),
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${list.name.replace(/\s+/g, "_")}_standings.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export Complete",
      description: "CSV file has been downloaded.",
    });
  };

  if (listLoading) {
    return (
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (listError || !list) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <h3 className="font-semibold text-lg mb-2">List Not Found</h3>
            <p className="text-muted-foreground mb-4">
              This list may have been deleted or doesn't exist.
            </p>
            <Link href="/">
              <Button data-testid="button-back-to-dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{list.name}</h1>
            {list.description && (
              <p className="text-muted-foreground mt-1">{list.description}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="secondary" className="gap-1">
                <TrendingUp className="h-3 w-3" />
                {getSportDisplayName(list.sportId)}
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <ListIcon className="h-3 w-3" />
                {list.level}
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Calendar className="h-3 w-3" />
                {list.season}
              </Badge>
              <Badge variant="outline">
                {(list.schoolIds as number[]).length} schools
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchStandings()}
            disabled={standingsFetching}
            data-testid="button-refresh"
          >
            {standingsFetching ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
          
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={openEditDialog}
                data-testid="button-edit"
              >
                <Edit2 className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit List</DialogTitle>
                <DialogDescription>
                  Update your list settings and schools
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    data-testid="input-edit-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={2}
                    data-testid="input-edit-description"
                  />
                </div>
                
                <SportFilters
                  sportName={editSportName}
                  gender={editGender}
                  level={editLevel}
                  season={editSeason}
                  onSportNameChange={setEditSportName}
                  onGenderChange={setEditGender}
                  onLevelChange={setEditLevel}
                  onSeasonChange={setEditSeason}
                />
                
                <div className="space-y-2">
                  <Label>Schools</Label>
                  <SchoolSearch
                    selectedSchools={editSchools}
                    onAddSchool={(school) => setEditSchools(prev => [...prev, school])}
                    onRemoveSchool={(id) => setEditSchools(prev => prev.filter(s => s.id !== id))}
                  />
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => updateMutation.mutate()}
                  disabled={updateMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-delete">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete List</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{list.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete"
                >
                  {deleteMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <StandingsTable
        standings={standings || []}
        isLoading={standingsLoading}
        error={standingsError ? "Failed to load standings data" : null}
        title={`${list.name} Standings`}
        onExport={handleExport}
      />
    </div>
  );
}
