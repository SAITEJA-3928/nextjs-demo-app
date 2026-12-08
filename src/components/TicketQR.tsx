import React from "react";

export function TicketQR({ code }: { code: string }) {
  const size = 13;
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      // Three finder corners
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r < 4 ? r : r - (size - 4);
        const lc = c < 4 ? c : c - (size - 4);
        const isBorder = lr === 0 || lr === 3 || lc === 0 || lc === 3;
        const isCenter = lr === 1 && lc === 1;
        row.push(isBorder || isCenter);
      } else {
        hash = (Math.imul(hash, 1664525) + 1013904223 + r * 17 + c) >>> 0;
        row.push((hash & 1) === 1);
      }
    }
    cells.push(row);
  }

  return (
    <div
      style={{
        background: "#ffffff",
        padding: "10px",
        borderRadius: "12px",
        display: "inline-flex",
        boxShadow: "0 6px 20px rgba(0,0,0,0.28)",
      }}
    >
      <svg
        width="104"
        height="104"
        viewBox={`0 0 ${size} ${size}`}
        shapeRendering="crispEdges"
      >
        <rect width={size} height={size} fill="#ffffff" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill="#090d16"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
