import ReceptionPageContent from './Reception_Page';
import { getClinicSettings } from '@/app/actions/settings';

export default async function ReceptionPage() {
  const settings = await getClinicSettings();
  return <ReceptionPageContent settings={settings} />;
}
