import Workspace from "@/components/Workspace";

export default function Page() {
  return (
    <Workspace
      local={process.env.SIGNLY_LOCAL === "1" && !process.env.VERCEL}
    />
  );
}
