import { type DetectionItem, resolveImageUrl } from '../services/api';

interface BoundingBoxPreviewProps {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  detections: DetectionItem[];
}

export default function BoundingBoxPreview({
  imageUrl,
  imageWidth,
  imageHeight,
  detections,
}: BoundingBoxPreviewProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
      <img
        src={resolveImageUrl(imageUrl)}
        alt="Uploaded road preview"
        className="block w-full object-contain"
      />
      {detections.length > 0 && imageWidth > 0 && imageHeight > 0 && (
        <svg
          viewBox={`0 0 ${imageWidth} ${imageHeight}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {detections.map((det, idx) => {
            const { x1, y1, x2, y2 } = det.bounding_box;
            const width = Math.max(0, x2 - x1);
            const height = Math.max(0, y2 - y1);
            return (
              <g key={`${det.class_name}-${idx}`}>
                <rect
                  x={x1}
                  y={y1}
                  width={width}
                  height={height}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={Math.max(2, imageWidth * 0.004)}
                />
                <text
                  x={x1}
                  y={Math.max(16, y1 - 6)}
                  fill="#38bdf8"
                  fontSize={Math.max(14, imageWidth * 0.022)}
                  fontWeight="bold"
                >
                  {det.class_name} {(det.confidence * 100).toFixed(0)}%
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
