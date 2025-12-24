import { useState } from "react";
import { Search, X, Plus, Loader2, Hash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import type { SchoolSearchResult } from "@shared/schema";
import { useDebounce } from "@/hooks/use-debounce";
import { useToast } from "@/hooks/use-toast";

interface SchoolSearchProps {
  selectedSchools: SchoolSearchResult[];
  onAddSchool: (school: SchoolSearchResult) => void;
  onRemoveSchool: (schoolId: number) => void;
}

export function SchoolSearch({ 
  selectedSchools, 
  onAddSchool, 
  onRemoveSchool 
}: SchoolSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [manualId, setManualId] = useState("");
  const [manualName, setManualName] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);
  const { toast } = useToast();

  const { data: results, isLoading, isFetching } = useQuery<SchoolSearchResult[]>({
    queryKey: ["/api/schools/search", { q: debouncedSearch }],
    queryFn: async () => {
      const res = await fetch(`/api/schools/search?q=${encodeURIComponent(debouncedSearch)}`);
      if (!res.ok) throw new Error("Failed to search schools");
      return res.json();
    },
    enabled: debouncedSearch.length >= 2,
  });

  const isSchoolSelected = (schoolId: number) => {
    return selectedSchools.some(s => s.id === schoolId);
  };
  
  const handleAddManualSchool = () => {
    const id = parseInt(manualId);
    if (isNaN(id) || id <= 0) {
      toast({
        title: "Invalid ID",
        description: "Please enter a valid MSHSAA school ID number.",
        variant: "destructive",
      });
      return;
    }
    
    if (!manualName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for this school.",
        variant: "destructive",
      });
      return;
    }
    
    if (isSchoolSelected(id)) {
      toast({
        title: "Already Added",
        description: "This school is already in your list.",
        variant: "destructive",
      });
      return;
    }
    
    onAddSchool({ id, name: manualName.trim() });
    setManualId("");
    setManualName("");
    toast({
      title: "School Added",
      description: `${manualName.trim()} has been added to your list.`,
    });
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="search" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="search" className="flex-1" data-testid="tab-search">
            <Search className="h-4 w-4 mr-2" />
            Search
          </TabsTrigger>
          <TabsTrigger value="manual" className="flex-1" data-testid="tab-manual">
            <Hash className="h-4 w-4 mr-2" />
            Add by ID
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="search" className="mt-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for schools..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-10"
              data-testid="input-school-search"
            />
            {(isLoading || isFetching) && debouncedSearch.length >= 2 && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
            {searchTerm && !isLoading && !isFetching && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setSearchTerm("")}
                data-testid="button-clear-search"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>

          {debouncedSearch.length >= 2 && results && results.length > 0 && (
            <Card className="p-0 overflow-hidden">
              <ScrollArea className="max-h-64">
                <div className="divide-y divide-border">
                  {results.map((school) => (
                    <div
                      key={school.id}
                      className="flex items-center justify-between gap-2 p-3 hover-elevate"
                      data-testid={`search-result-${school.id}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {school.logoUrl && (
                          <img 
                            src={school.logoUrl} 
                            alt="" 
                            className="h-6 w-6 rounded-sm object-contain flex-shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium truncate">{school.name}</p>
                          {school.city && (
                            <p className="text-xs text-muted-foreground">{school.city}</p>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={isSchoolSelected(school.id) ? "secondary" : "default"}
                        onClick={() => {
                          if (isSchoolSelected(school.id)) {
                            onRemoveSchool(school.id);
                          } else {
                            onAddSchool(school);
                          }
                        }}
                        disabled={isSchoolSelected(school.id)}
                        data-testid={`button-add-school-${school.id}`}
                      >
                        {isSchoolSelected(school.id) ? (
                          "Added"
                        ) : (
                          <>
                            <Plus className="h-3 w-3 mr-1" />
                            Add
                          </>
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          )}

          {debouncedSearch.length >= 2 && results && results.length === 0 && !isLoading && (
            <Card className="p-4 text-center text-muted-foreground">
              <p>No schools found matching "{debouncedSearch}"</p>
              <p className="text-xs mt-1">Try the "Add by ID" tab if you know the school's MSHSAA ID</p>
            </Card>
          )}

          {debouncedSearch.length > 0 && debouncedSearch.length < 2 && (
            <p className="text-sm text-muted-foreground text-center">
              Type at least 2 characters to search
            </p>
          )}
        </TabsContent>
        
        <TabsContent value="manual" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Add a school by its MSHSAA ID. You can find school IDs on the MSHSAA website URLs.
          </p>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="manual-id">School ID</Label>
              <Input
                id="manual-id"
                type="number"
                placeholder="e.g., 345"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                data-testid="input-manual-id"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="manual-name">School Name</Label>
              <Input
                id="manual-name"
                placeholder="e.g., Lincoln High School"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                data-testid="input-manual-name"
              />
            </div>
            <Button 
              onClick={handleAddManualSchool}
              className="w-full"
              data-testid="button-add-manual"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add School
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {selectedSchools.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Selected Schools ({selectedSchools.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedSchools.map((school) => (
              <Badge
                key={school.id}
                variant="secondary"
                className="gap-1 pr-1"
                data-testid={`badge-school-${school.id}`}
              >
                {school.name}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 ml-1 rounded-full"
                  onClick={() => onRemoveSchool(school.id)}
                  data-testid={`button-remove-school-${school.id}`}
                >
                  <X className="h-2.5 w-2.5" />
                </Button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
