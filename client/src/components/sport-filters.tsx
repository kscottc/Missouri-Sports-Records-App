import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  SPORTS, 
  LEVELS, 
  SEASONS, 
  getUniqueSportNames, 
  getGendersForSport,
  getSportIdByNameAndGender 
} from "@/lib/constants";

interface SportFiltersProps {
  sportName: string;
  gender: string;
  level: string;
  season: string;
  onSportNameChange: (name: string) => void;
  onGenderChange: (gender: string) => void;
  onLevelChange: (level: string) => void;
  onSeasonChange: (season: string) => void;
}

export function SportFilters({
  sportName,
  gender,
  level,
  season,
  onSportNameChange,
  onGenderChange,
  onLevelChange,
  onSeasonChange,
}: SportFiltersProps) {
  const sportNames = getUniqueSportNames();
  const availableGenders = sportName ? getGendersForSport(sportName) : [];

  const handleSportChange = (newSportName: string) => {
    onSportNameChange(newSportName);
    const genders = getGendersForSport(newSportName);
    if (genders.length === 1) {
      onGenderChange(genders[0]);
    } else if (!genders.includes(gender)) {
      onGenderChange(genders[0] || "");
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div className="space-y-2">
        <Label htmlFor="sport">Sport</Label>
        <Select value={sportName} onValueChange={handleSportChange}>
          <SelectTrigger id="sport" data-testid="select-sport">
            <SelectValue placeholder="Select sport" />
          </SelectTrigger>
          <SelectContent>
            {sportNames.map((name) => (
              <SelectItem key={name} value={name} data-testid={`option-sport-${name}`}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="gender">Gender</Label>
        <Select 
          value={gender} 
          onValueChange={onGenderChange}
          disabled={!sportName || availableGenders.length <= 1}
        >
          <SelectTrigger id="gender" data-testid="select-gender">
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            {availableGenders.map((g) => (
              <SelectItem key={g} value={g} data-testid={`option-gender-${g}`}>
                {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="level">Level</Label>
        <Select value={level} onValueChange={onLevelChange}>
          <SelectTrigger id="level" data-testid="select-level">
            <SelectValue placeholder="Select level" />
          </SelectTrigger>
          <SelectContent>
            {LEVELS.map((l) => (
              <SelectItem key={l} value={l} data-testid={`option-level-${l}`}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="season">Season</Label>
        <Select value={season} onValueChange={onSeasonChange}>
          <SelectTrigger id="season" data-testid="select-season">
            <SelectValue placeholder="Select season" />
          </SelectTrigger>
          <SelectContent>
            {SEASONS.map((s) => (
              <SelectItem key={s} value={s} data-testid={`option-season-${s}`}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
