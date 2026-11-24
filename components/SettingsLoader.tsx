import SettingsForm from "@/components/SettingsForm";
import { getSettingsData } from "@/lib/data";

export default function SettingsLoader() {
  const data = getSettingsData();
  return (
    <SettingsForm
      settings={data.settings}
      baselines={data.baselines}
      tubes={data.tubes.map((tube) => ({
        id: tube.id,
        code: tube.tube_code,
        location: tube.location ?? "",
      }))}
    />
  );
}
