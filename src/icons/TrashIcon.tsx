import type { SVGProps } from "react";

interface TrashIconProps extends SVGProps<SVGSVGElement> {
  width?: string | number;
  height?: string | number;
  className?: string;
}

const TrashIcon = ({
  width = "9.8rem",
  height = "10.1rem",
  ...props
}: TrashIconProps) => (
  <svg
    width="17"
    height="22"
    viewBox="0 0 17 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M1.21274 19.4039C1.21274 20.7379 2.30421 21.8294 3.63823 21.8294H13.3402C14.6742 21.8294 15.7656 20.7379 15.7656 19.4039V4.85097H1.21274V19.4039ZM3.63823 7.27645H13.3402V19.4039H3.63823V7.27645ZM12.7338 1.21274L11.5211 0H5.45734L4.2446 1.21274H0V3.63823H16.9784V1.21274H12.7338Z"
      fill="#DF3841"
    />
  </svg>
);

export default TrashIcon;
