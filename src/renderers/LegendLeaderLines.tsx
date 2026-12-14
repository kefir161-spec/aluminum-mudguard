import { LINE_THIN_PX, mm } from '../domain/eskd';
import type { LegendAnchor } from './legendAnchors';

type Props = {
  matRight: number;
  anchors: LegendAnchor[];
  labelX: number;
};

/** Условные обозначения выносками справа от полотна. */
export const LegendLeaderLines = ({ matRight, anchors, labelX }: Props) => (
  <g className="eskd-legend-leaders">
    {anchors.map((anchor) => (
      <g key={anchor.type}>
        <line
          x1={matRight}
          y1={anchor.y}
          x2={labelX - mm(1)}
          y2={anchor.y}
          stroke="#000"
          strokeWidth={LINE_THIN_PX}
        />
        <circle cx={matRight} cy={anchor.y} r={mm(0.6)} fill="#000" />
        <text
          x={labelX}
          y={anchor.y}
          dominantBaseline="middle"
          className="eskd-text"
          style={{ fontSize: 15 }}
        >
          {anchor.label}
        </text>
      </g>
    ))}
  </g>
);
