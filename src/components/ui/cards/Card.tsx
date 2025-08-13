import React from "react";

interface CardProps {
  title: string | React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({
  title,
  icon,
  children,
  className = "",
}) => {
  return (
    <div
      className={`bg-white shadow rounded-lg p-6 dark:bg-gray-800 ${className}`}
    >
      <div className="flex items-center mb-4">
        {icon && <div className="mr-2">{icon}</div>}
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
};

export default Card;
