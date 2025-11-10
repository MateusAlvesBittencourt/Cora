interface LogoutIconProps {
  color?: string;
  width?: string | number;
  height?: string | number;
  className?: string;
}

const LogoutIcon: React.FC<LogoutIconProps> = ({
  color = "#DF3841",
  width = "2.4rem",
  height = "2.4rem",
  className = "",
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  );
};

export default LogoutIcon;
