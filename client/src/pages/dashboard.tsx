import { Link } from "wouter";
import { Plus, Trophy, List, TrendingUp, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { SchoolList } from "@shared/schema";
import { getSportDisplayName } from "@/lib/constants";

export default function Dashboard() {
  const { data: lists, isLoading } = useQuery<SchoolList[]>({
    queryKey: ["/api/lists"],
  });

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Create and manage your custom conference standings
          </p>
        </div>
        <Link href="/new">
          <Button data-testid="button-new-list">
            <Plus className="h-4 w-4 mr-2" />
            New List
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : lists && lists.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lists.map((list) => (
            <Link key={list.id} href={`/list/${list.id}`}>
              <Card className="h-full hover-elevate cursor-pointer transition-shadow" data-testid={`card-list-${list.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Trophy className="h-5 w-5 text-primary flex-shrink-0" />
                      <CardTitle className="text-base truncate">{list.name}</CardTitle>
                    </div>
                    <Badge variant="secondary" className="flex-shrink-0">
                      {(list.schoolIds as number[]).length} schools
                    </Badge>
                  </div>
                  {list.description && (
                    <CardDescription className="line-clamp-2">
                      {list.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      <span>{getSportDisplayName(list.sportId)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <List className="h-3 w-3" />
                      <span>{list.level}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{list.season}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Trophy className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No Lists Yet</h3>
            <p className="text-muted-foreground max-w-sm mb-4">
              Create your first custom standings list to track conference or rivalry records.
            </p>
            <Link href="/new">
              <Button data-testid="button-create-first-list">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First List
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                1
              </div>
              <div>
                <h4 className="font-medium">Create a List</h4>
                <p className="text-sm text-muted-foreground">
                  Name your list and select the sport, level, and season.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                2
              </div>
              <div>
                <h4 className="font-medium">Add Schools</h4>
                <p className="text-sm text-muted-foreground">
                  Search and add schools from MSHSAA to your list.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                3
              </div>
              <div>
                <h4 className="font-medium">View Standings</h4>
                <p className="text-sm text-muted-foreground">
                  See aggregated standings for your custom conference.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
