import { useState, useEffect, useRef } from "react";
import "../styles/popup.css";
import AgeRange from "./AgeRange";

interface PopupProps {
  ageFilters: { [key: string]: boolean };
  onAgeFilterChange: (ageGroup: string, checked: boolean) => void;
  onClose?: () => void;
}

function Popup({ ageFilters, onAgeFilterChange, onClose }: PopupProps) {
  const [isOpen, setIsOpen] = useState(true);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        if (onClose) onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="popup-container" ref={popupRef}>
      <div className="popup-dropdown">
        <AgeRange
          ageFilters={ageFilters}
          onAgeFilterChange={onAgeFilterChange}
        />
      </div>
    </div>
  );
}

export default Popup;
