import React, { useRef } from 'react';
import { MapPoint } from '../types';

interface CdoMapProps {
  height?: number;
  showMe?: boolean;
  meLabel?: string;
  mePoint?: MapPoint;
  showDest?: boolean;
  destLabel?: string;
  destPoint?: MapPoint;
  showRoute?: boolean;
  showVehicle?: boolean;
  vehicleEmoji?: string;
  showDraggablePin?: boolean;
  pinPoint?: MapPoint;
  onPinChange?: (point: MapPoint) => void;
}

const ROADS: Array<[string, number]> = [
  ['Corrales Ave', 60],
  ['Limketkai Dr', 150],
  ['Tiano Bros St', 250],
  ['Osmeña St', 340],
];

const VERTICAL_ROADS = [70, 190, 300];

export const CdoMap: React.FC<CdoMapProps> = ({
  height = 260,
  showMe = false,
  meLabel = 'You · Divisoria',
  mePoint = { x: 70, y: 250 },
  showDest = false,
  destLabel = 'Centrio Mall',
  destPoint = { x: 190, y: 60 },
  showRoute = false,
  showVehicle = false,
  vehicleEmoji = '🏍️',
  showDraggablePin = false,
  pinPoint = { x: 190, y: 120 },
  onPinChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const clampPoint = (clientX: number, clientY: number): MapPoint | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.max(24, Math.min(366, Math.round(((clientX - rect.left) / rect.width) * 390)));
    const y = Math.max(24, Math.min(height - 20, Math.round(((clientY - rect.top) / rect.height) * height)));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onPinChange) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = clampPoint(e.clientX, e.clientY);
    if (pt) onPinChange(pt);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onPinChange || !draggingRef.current) return;
    const pt = clampPoint(e.clientX, e.clientY);
    if (pt) onPinChange(pt);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const midY = 150;
  const routePath = `M${mePoint.x} ${mePoint.y} V${midY} H${destPoint.x} V${destPoint.y}`;
  const driverApproachPath = `M${destPoint.x} ${destPoint.y} H${destPoint.x} V${midY} H${mePoint.x} V${Math.max(24, mePoint.y - 10)}`;
  const isCar = vehicleEmoji === '🚗';

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 390 ${height}`}
      width="100%"
      style={{
        background: '#eceee9',
        flex: 'none',
        display: 'block',
        cursor: onPinChange ? 'crosshair' : 'default',
        touchAction: onPinChange ? 'none' : 'auto',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {ROADS.map(([name, y]) => (
        <g key={name}>
          <path d={`M0 ${y} H390`} stroke="#fff" strokeWidth="12" />
          <text x="8" y={y - 9} fontSize="9" fill="#6b7280" fontFamily="Inter, sans-serif">
            {name}
          </text>
        </g>
      ))}
      {VERTICAL_ROADS.map((x) => (
        <path key={x} d={`M${x} 0 V${height}`} stroke="#fff" strokeWidth="9" />
      ))}
      <path
        d="M0 220 Q120 200 200 240 T390 210"
        stroke="#b6d7f2"
        strokeWidth="22"
        fill="none"
      />
      <text x="230" y="244" fontSize="9" fill="#3b82a0" fontFamily="Inter, sans-serif">
        Cagayan River
      </text>

      {showRoute && (
        <path
          id="rt"
          d={routePath}
          stroke="#171ACA"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {showMe && (
        <g transform={`translate(${mePoint.x},${mePoint.y})`}>
          <circle r="15" fill="rgba(95,142,208,0.22)" />
          <circle r="8.5" fill="#171ACA" stroke="#fff" strokeWidth="3" />
          <text
            y="-15"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#1f2328"
            fontFamily="Inter, sans-serif"
          >
            {meLabel}
          </text>
        </g>
      )}

      {showDest && (
        <g transform={`translate(${destPoint.x},${destPoint.y})`}>
          <circle r="9" fill="#020381" stroke="#fff" strokeWidth="3" />
          <text
            y="-14"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#1f2328"
            fontFamily="Inter, sans-serif"
          >
            {destLabel}
          </text>
        </g>
      )}

      {showVehicle && (
        <g>
          <circle r="13" fill="#171ACA" stroke="#fff" strokeWidth="2.5" />
          <text
            y="4"
            fontSize="10"
            fontWeight="700"
            fill="#fff"
            textAnchor="middle"
            fontFamily="Poppins, sans-serif"
          >
            {isCar ? 'CAR' : 'MC'}
          </text>
          <animateMotion dur="9s" repeatCount="indefinite" path={driverApproachPath} />
        </g>
      )}

      {showDraggablePin && (
        <g transform={`translate(${pinPoint.x},${pinPoint.y})`}>
          <path
            d="M0 0 C-7 -9 -11 -15 -11 -21 A11 11 0 1 1 11 -21 C11 -15 7 -9 0 0 Z"
            fill="#171ACA"
            stroke="#fff"
            strokeWidth="2.5"
          />
          <circle cy="-21" r="4" fill="#fff" />
        </g>
      )}
    </svg>
  );
};
