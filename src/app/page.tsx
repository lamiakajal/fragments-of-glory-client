import { Experience } from '@/components/Experience';
import { loadScenes } from '@/lib/api';

// Re-check the server for fresh scene data at most once a minute.
export const revalidate = 60;

export default async function HomePage() {
  // Falls back to local scenes, so the page works even if the server is down.
  const { scenes, pending } = await loadScenes();
  return <Experience scenes={scenes} pending={pending} />;
}
