import { InstallEvoCalendar } from '@evomark/evo-calendar';
import '@evomark/evo-calendar/style.css';
import { createApp } from 'vue';
import App from './App.vue';
import './demo.css';

createApp(App).use(InstallEvoCalendar, {}).mount('#app');
