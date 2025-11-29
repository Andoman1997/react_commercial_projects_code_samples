import React, { useEffect, useState } from 'react';

// component for displaying icons from SVG sprite
// loads sprite once and reuses it

interface SvgSpriteIconProps {
  iconId: string;
  fontSize?: string;
  className?: string;
  color?: string;
  hoverColor?: string;
  onClick?: React.MouseEventHandler<SVGSVGElement>;
}

// global state for tracking sprite loading
let isSpriteLoaded = false;
let spriteLoadPromise: Promise<void> | null = null;
const spriteUrl = '/icons/sprite.svg';

const loadSprite = (): Promise<void> => {
  // if sprite already loaded - return resolved Promise
  if (isSpriteLoaded) {
    return Promise.resolve();
  }

  // if loading already in progress - return existing Promise
  if (spriteLoadPromise) {
    return spriteLoadPromise;
  }

  // create new Promise for loading
  spriteLoadPromise = fetch(spriteUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to load sprite: ${response.statusText}`);
      }
      return response.text();
    })
    .then((text) => {
      const div = document.createElement('div');
      div.style.display = 'none';
      div.innerHTML = text;
      document.body.appendChild(div);
      isSpriteLoaded = true;
    })
    .catch((error) => {
      console.error('Sprite loading error:', error);
      // reset Promise on error so retry is possible
      spriteLoadPromise = null;
      throw error;
    });

  return spriteLoadPromise;
};

export const SpriteIcon = ({
  iconId,
  className,
  fontSize = '16px',
  color,
  hoverColor,
  onClick,
  ...props
}: SvgSpriteIconProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [spriteLoaded, setSpriteLoaded] = useState(isSpriteLoaded);

  useEffect(() => {
    if (!isSpriteLoaded) {
      loadSprite()
        .then(() => setSpriteLoaded(true))
        .catch(() => setSpriteLoaded(false));
    }
  }, []);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const svgStyle: React.CSSProperties = {
    width: fontSize,
    height: fontSize,
    fill: isHovered && hoverColor ? hoverColor : color,
  };

  const iconPath = `#${iconId}`;

  // don't render icon until sprite is loaded
  if (!spriteLoaded) {
    return null;
  }

  return (
    <svg
      className={className}
      style={svgStyle}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      <use href={iconPath} />
    </svg>
  );
};

