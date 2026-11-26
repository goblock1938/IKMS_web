import SettingsForm from "@/components/SettingsForm";
import SimSettingsPanel from "@/components/SimSettingsPanel";
import { getSettingsData } from "@/lib/data";

export default function SettingsLoader() {
  const data = getSettingsData();
  return (
    <>
      <SimSettingsPanel />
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
