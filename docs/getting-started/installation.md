---
title: 'Installation'
---

# Installation

<BaseAlert title="Dependencies" hide-title>

[Vue.js](https://vuejs.org) 3.2+ is required.
</BaseAlert>

## Install Plugin

::: code-group

```shell [pnpm]
pnpm add @evomark/evo-calendar
```

```shell [npm]
npm install @evomark/evo-calendar
```

```shell [yarn]
yarn add @evomark/evo-calendar
```

:::

## Use Plugin

<BaseAlert title="CSS import">

**All installation methods require manual import of component styles. This is due to Vite build restrictions in library mode.**
</BaseAlert>

```js
import '@evomark/evo-calendar/style.css';
```

### Method 1: Use Globally

The plugin registers every component with the `componentPrefix` default (`V`), giving `VEvoCalendar`, `VEvoDatePicker`, `VEvoPopover` and `VEvoPopoverRow`.

::: code-group

```js [main.js]
import { InstallEvoCalendar } from '@evomark/evo-calendar';
import '@evomark/evo-calendar/style.css';

// Use plugin with optional defaults
app.use(InstallEvoCalendar, {});
```

```html [MyComponent.vue]
<template>
  <VEvoCalendar />
  <VEvoDatePicker v-model="date" />
</template>
```

:::

### Method 2: Use Components Globally

::: code-group

```js [main.js]
import { setupCalendar, EvoCalendar, EvoDatePicker } from '@evomark/evo-calendar';
import '@evomark/evo-calendar/style.css';

// Use plugin defaults (optional)
app.use(setupCalendar, {});

// Use the components
app.component('VEvoCalendar', EvoCalendar);
app.component('VEvoDatePicker', EvoDatePicker);
```

```html [MyComponent.vue]
<template>
  <VEvoCalendar />
  <VEvoDatePicker v-model="date" />
</template>
```

:::

### Method 3: Use Components As Needed

::: code-group

```js [main.js]
import { setupCalendar } from '@evomark/evo-calendar';
import '@evomark/evo-calendar/style.css';

// Use calendar defaults (optional)
app.use(setupCalendar, {});
```

```vue [MyComponent.vue]
<script setup>
import { ref } from 'vue';
import { EvoCalendar, EvoDatePicker } from '@evomark/evo-calendar';

const date = ref(new Date());
</script>

<template>
  <EvoCalendar />
  <EvoDatePicker v-model="date" />
</template>
```

:::

### Plugin Defaults

As referenced above, custom defaults can be provided when using the plugin, but still can be overridden by props on `VEvoCalendar` or `VEvoDatePicker` components.

[Reference defaults](/calendar/api#defaults)

## Use from CDN

The browser build exposes the library as the global `EvoCalendar` and includes its styles, so no stylesheet link is needed.

```html
<html>
  <head>
    <meta charset='utf-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1, shrink-to-fit=no'>
    <meta http-equiv='x-ua-compatible' content='ie=edge'>
  </head>
  <body>
    <div id='app'>
      <v-evo-calendar></v-evo-calendar>
      <v-evo-date-picker v-model='selectedDate'></v-evo-date-picker>
    </div>

    <!-- Vue  -->
    <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
    <!-- EvoCalendar -->
    <script src="https://unpkg.com/@evomark/evo-calendar"></script>

    <script>
      const { createApp } = Vue

      createApp({
        data() {
          return {
            selectedDate: null,
          }
        }
      })
        .use(EvoCalendar.InstallEvoCalendar)
        .mount('#app')
    </script>
  </body>
</html>
```
