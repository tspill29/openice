// react-native-maps has no web implementation. The web build exists for quick
// layout checks in a browser, not as a product, so this says so plainly rather
// than shipping a half-map.
import { Empty, Screen } from '@/components/ui';

export default function MapScreenWeb() {
  return (
    <Screen>
      <Empty
        title="The map is iOS only"
        body="Open Ice is an iOS app; this web build is for checking layout. Use the Rinks tab to browse the same dataset here."
      />
    </Screen>
  );
}
