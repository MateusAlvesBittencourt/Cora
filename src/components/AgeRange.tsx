import { useEffect, useState } from "react";
import userService from "../services/userService";
import "../styles/AgeRangeStyle.css";

interface AgeRangeProps {
  ageFilters: { [key: string]: boolean };
  onAgeFilterChange: (ageGroup: string, checked: boolean) => void;
}

function AgeRange({ ageFilters, onAgeFilterChange }: AgeRangeProps) {
  const [ageGroups, setAgeGroups] = useState<string[]>([]);

  useEffect(() => {
    const userInfo = userService.getCurrentUser();
    userInfo.then((data) => {
      const children = data.children || [];
      const uniqueAgeGroups = Array.from(
        new Set(
          children.map((child) => child.age_group).filter((group) => group)
        )
      ).sort();
      setAgeGroups(uniqueAgeGroups);
    })
  }, []);

  return (
    <div className="age-range-container">
      {ageGroups.map((ageGroup) => (
        <div key={ageGroup} className="age-range-item">
          <span className="age-text">{ageGroup}</span>
          <div className="checkbox-container">
            <input
              className="checkbox"
              type="checkbox"
              id={`filtro-${ageGroup}`}
              checked={ageFilters[ageGroup] || false}
              onChange={(e) => onAgeFilterChange(ageGroup, e.target.checked)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default AgeRange;
