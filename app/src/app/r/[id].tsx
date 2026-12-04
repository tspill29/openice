// Where a shared link lands.
//
// https://rinks.fjallout.com/r/<id> is one URL doing two jobs: on the web the
// API Worker serves a share page for it (api/src/share.ts), and on an iPhone
// with the app installed it is a universal link, so iOS hands the path to the
// app instead of opening Safari. The path has to resolve to a route or the app
// opens on a "not found" screen, which is worse than having no universal link
// at all -- the browser would at least have shown the page.
//
// So this exists only to forward. The rink screen is not moved to /r/<id>,
// because /rink/<id> is what every push inside the app uses and what the share
// page's own deep link already names.
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function SharedRink() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // No id is not reachable from a /r/<something> URL, but an empty one would
  // push the rink screen with nothing to look up; the map is the honest answer.
  if (!id) return <Redirect href="/" />;
  return <Redirect href={{ pathname: '/rink/[id]', params: { id } }} />;
}
