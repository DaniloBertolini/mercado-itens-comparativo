import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { App } from './ui/App';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/onest';
import './styles.css';

registerSW({ immediate: true });
render(<App />, document.getElementById('app')!);
