import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  LEVELS, 
  getUniqueSportNames, 
  getGendersForSport,
} from "@/lib/constants";

interface SportFiltersProps {
  sportName: string;
  gender: string;
  level: string;
  onSportNameChange: (name: string) => void;
  onGenderChange: (gender: string) => void;
  onLevelChange: (level: string) => void;
}

export function SportFilters({
  sportName,
  gender,
  level,
  onSportNameChange,
  onGenderChange,
  onLevelChange,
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
    <div className="grid grid-cols-3 gap-4">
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
    </div>
  );
}
