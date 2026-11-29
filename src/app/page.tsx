import { Experience } from '@/components/Experience';
import { scenes } from '@/data/scenes';

export default function HomePage() {
  // Scene data is local, so the experience never depends on the server.
  return <Experience scenes={scenes} />;
}
