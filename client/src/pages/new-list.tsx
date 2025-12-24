import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SportFilters } from "@/components/sport-filters";
import { SchoolSearch } from "@/components/school-search";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getSportIdByNameAndGender, SEASONS } from "@/lib/constants";
import type { SchoolSearchResult, SchoolList } from "@shared/schema";
import { Link } from "wouter";

export default function NewList() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sportName, setSportName] = useState("Basketball");
  const [gender, setGender] = useState("Boys");
  const [level, setLevel] = useState("Varsity");
  const [season, setSeason] = useState(SEASONS[0]);
  const [selectedSchools, setSelectedSchools] = useState<SchoolSearchResult[]>([]);

  const createListMutation = useMutation({
    mutationFn: async () => {
      const sportId = getSportIdByNameAndGender(sportName, gender);
      if (!sportId) throw new Error("Invalid sport selection");
      
      const data = {
        name,
        description: description || undefined,
        sportId,
        level,
        season,
        schoolIds: selectedSchools.map(s => s.id),
      };
      
      const response = await apiRequest("POST", "/api/lists", data);
      return response.json() as Promise<SchoolList>;
    },
    onSuccess: (newList) => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
      toast({
        title: "List Created",
        description: `"${newList.name}" has been created successfully.`,
      });
      navigate(`/list/${newList.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create list",
        variant: "destructive",
      });
    },
  });

  const handleAddSchool = (school: SchoolSearchResult) => {
    setSelectedSchools(prev => [...prev, school]);
  };

  const handleRemoveSchool = (schoolId: number) => {
    setSelectedSchools(prev => prev.filter(s => s.id !== schoolId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for your list.",
        variant: "destructive",
      });
      return;
    }
    if (selectedSchools.length === 0) {
      toast({
        title: "Schools Required",
        description: "Please add at least one school to your list.",
        variant: "destructive",
      });
      return;
    }
    createListMutation.mutate();
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Create New List</h1>
          <p className="text-muted-foreground">
            Build a custom standings list for your conference or group
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>List Details</CardTitle>
            <CardDescription>
              Give your list a name and optional description
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Kaysinger Conference"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-list-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Optional description for your list..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                data-testid="input-list-description"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sport Settings</CardTitle>
            <CardDescription>
              Select the sport, level, and season for this standings list
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SportFilters
              sportName={sportName}
              gender={gender}
              level={level}
              season={season}
              onSportNameChange={setSportName}
              onGenderChange={setGender}
              onLevelChange={setLevel}
              onSeasonChange={setSeason}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Schools</CardTitle>
            <CardDescription>
              Search and add schools to include in your standings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SchoolSearch
              selectedSchools={selectedSchools}
              onAddSchool={handleAddSchool}
              onRemoveSchool={handleRemoveSchool}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Link href="/">
            <Button variant="outline" type="button" data-testid="button-cancel">
              Cancel
            </Button>
          </Link>
          <Button 
            type="submit" 
            disabled={createListMutation.isPending}
            data-testid="button-save-list"
          >
            {createListMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Create List
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
