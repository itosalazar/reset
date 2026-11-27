import { notFound } from "next/navigation";
import { SessionScreen } from "@/components/session/SessionScreen";
import { getExperience } from "@/content/experiences";

export default async function SessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const exp = getExperience(id);
  if (!exp) notFound();

  const d = Number(sp.d);
  const duration = Number.isFinite(d) && exp.durations.includes(d) ? d : undefined;
  return <SessionScreen id={exp.id} initialDuration={duration} quick={sp.quick === "1"} />;
}
