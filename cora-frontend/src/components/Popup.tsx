import { useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import "../styles/popup.css";
import AgeRange from "./AgeRange";

interface PopupProps {
  ageFilters: { [key: string]: boolean };
  onAgeFilterChange: (ageGroup: string, checked: boolean) => void;
  onClose?: () => void;
  position?: { top: number; left: number };
}

function Popup({ ageFilters, onAgeFilterChange, onClose, position }: PopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setTimeout(() => {
          if (onClose) onClose();
        }, 50);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const style: React.CSSProperties = position
    ? {
        position: "absolute" as React.CSSProperties["position"],
        top: position.top,
        left: position.left,
        zIndex: 1001,
      }
    : {};

  return ReactDOM.createPortal(
    <div className="popup-container" ref={popupRef} style={style}>
      <div className="popup-dropdown">
        <AgeRange
          ageFilters={ageFilters}
          onAgeFilterChange={onAgeFilterChange}
        />
      </div>
    </div>,
    document.body
  );
}

export default Popup;
