import DefaultTheme from 'vitepress/theme';
import Bridge from './Bridge.vue';
import DataTable from './DataTable.vue';
import LivePage from './LivePage.vue';
import GetPlugin from './GetPlugin.vue';
import Steps from './Steps.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    for (const [name, c] of Object.entries({ Bridge, DataTable, GetPlugin, LivePage, Steps })) app.component(name, c);
  },
};
