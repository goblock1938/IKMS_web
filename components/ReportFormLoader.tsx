import ReportForm from "@/components/ReportForm";

export default async function ReportFormLoader({ today }: { today: string }) {
  return <ReportForm today={today} />;
}
