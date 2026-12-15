import { launch } from './launcher';
import styles from './panel.css';
import { panel } from './panel';

launch(
  (slot, name, close, native) =>
    panel(slot, { surface: 'modal', name, domain: location.hostname, close, native }),
  styles,
);
