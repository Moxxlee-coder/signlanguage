import samples from "@/data/hands.json";

export const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const motion: Record<string, string> = {
  J: "ชูนิ้วก้อยแล้วลากปลายนิ้วเป็นรูป J",
  Z: "ใช้นิ้วชี้เขียนรูป Z กลางอากาศ",
};

export default function Hand({ letter }: { letter: string }) {
  const points =
    samples[(letter === "J" ? "I" : letter) as keyof typeof samples]?.[0];
  if (!points) return null;
  const xs = points.filter((_, i) => i % 2 === 0),
    ys = points.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const size = Math.max(Math.max(...xs) - x, Math.max(...ys) - y) + 310;
  const line = (indices: number[]) =>
    indices.map((i) => xs[i] + "," + ys[i]).join(" ");
  return (
    <svg
      role="img"
      aria-label={"ตัวอย่างท่า " + letter}
      viewBox={[
        (x + Math.max(...xs) - size) / 2,
        (y + Math.max(...ys) - size) / 2,
        size,
        size,
      ].join(" ")}
    >
      <polygon
        points={line([0, 1, 5, 9, 13, 17])}
        fill="currentColor"
        opacity=".14"
      />
      {[
        [0, 1, 2, 3, 4],
        [0, 5, 6, 7, 8],
        [5, 9, 10, 11, 12],
        [9, 13, 14, 15, 16],
        [13, 17, 18, 19, 20],
        [17, 0],
      ].map((part, i) => (
        <polyline
          key={i}
          points={line(part)}
          fill="none"
          stroke="currentColor"
          strokeWidth="34"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {xs.map((cx, i) => (
        <circle
          key={i}
          cx={cx}
          cy={ys[i]}
          r={i % 4 === 0 ? 44 : 29}
          fill={i && i % 4 === 0 ? "#fa9563" : "currentColor"}
        />
      ))}
    </svg>
  );
}
