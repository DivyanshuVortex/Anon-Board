import React from "react";

interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({ className = "", width, height }) => {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-card ${className}`}
      style={{
        width,
        height,
      }}
    />
  );
};

export default Skeleton;
