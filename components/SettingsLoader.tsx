import SettingsForm from "@/components/SettingsForm";
import SimSettingsPanel from "@/components/SimSettingsPanel";
import { listDailyCheckReports } from "@/lib/daily-check-store";
import { getSettingsData } from "@/lib/data";

export default async function SettingsLoader() {
  const data = getSettingsData();
  const initialReportCount = (await listDailyCheckReports()).length;
  return (
    <>
      <SimSettingsPanel initialReportCount={initialReportCount} />
      <SettingsForm
        settings={data.settings}
        baselines={data.baselines}
        tubes={data.tubes.map((tube) => ({
          id: tube.id,
          code: tube.tube_code,
          location: tube.location ?? "",
        }))}
      />
    </>
  );
}
