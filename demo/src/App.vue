<template>
  <div class="page">
    <header class="page-header">
      <h1>Evo Calendar</h1>
      <p>Every example below uses the built package, exactly as an app would install it.</p>
    </header>

    <!-- Shared settings, applied to every example -->
    <div class="toolbar">
      <label>
        Color
        <select v-model="color">
          <option v-for="c in colors" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <label>
        Theme
        <select v-model="theme">
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System</option>
        </select>
      </label>
      <label>
        Locale
        <select v-model="locale">
          <option v-for="l in locales" :key="l.id" :value="l.id">{{ l.label }}</option>
        </select>
      </label>
      <label>
        First day of week
        <select v-model.number="firstDayOfWeek">
          <option :value="1">Sunday</option>
          <option :value="2">Monday</option>
          <option :value="7">Saturday</option>
        </select>
      </label>
    </div>

    <h2>Calendar</h2>
    <div class="grid">
      <DemoCard title="Attributes" description="Highlights, dots, bars, content styling and popover labels (hover the days).">
        <EvoCalendar v-bind="shared" :attributes="attributes" />
      </DemoCard>

      <DemoCard
        title="Repeating dates"
        description="Every other Tuesday (dots), the last Friday of each month (highlight) and the 1st–3rd of each month (bar)."
      >
        <EvoCalendar v-bind="shared" :attributes="repeatingAttributes" />
      </DemoCard>

      <DemoCard title="Disabled dates" description="Weekends are disabled, and dates are limited to two months either side of today.">
        <EvoCalendar v-bind="shared" :disabled-dates="disabledWeekends" :min-date="minDate" :max-date="maxDate" />
      </DemoCard>

      <DemoCard title="Week numbers & title position" description="ISO week numbers, a left-aligned title, and the month/year picker opening to the right.">
        <EvoCalendar
          v-bind="shared"
          show-iso-weeknumbers
          title-position="left"
          nav-popover-placement="right-start"
        />
      </DemoCard>

      <DemoCard title="Weekly view" description="view=&quot;weekly&quot; with an expanded, borderless calendar.">
        <EvoCalendar v-bind="shared" view="weekly" expanded borderless :attributes="attributes" />
      </DemoCard>

      <DemoCard title="Custom day content" description="The day-content slot, adding an emoji to some days.">
        <EvoCalendar v-bind="shared">
          <template #day-content="{ day, dayProps, dayEvents }">
            <div v-bind="dayProps" class="day-with-emoji" v-on="dayEvents">
              {{ day.label }}
              <span v-if="emojis[day.day]" class="day-emoji">{{ emojis[day.day] }}</span>
            </div>
          </template>
        </EvoCalendar>
      </DemoCard>

      <DemoCard class="wide" title="Multiple months" description="Two rows of three columns, stepping one month at a time.">
        <EvoCalendar v-bind="shared" :rows="2" :columns="3" :step="1" :attributes="attributes" />
      </DemoCard>
    </div>

    <h2>Date picker</h2>
    <div class="grid">
      <DemoCard title="Single date" description="Click a date to select it; click it again to clear it.">
        <EvoDatePicker v-bind="shared" v-model="date" />
        <template #value>{{ format(date) }}</template>
      </DemoCard>

      <DemoCard title="Date range" description="Click a start and end date; the range previews as you move.">
        <EvoDatePicker v-bind="shared" v-model.range="range" />
        <template #value>{{ format(range?.start) }} → {{ format(range?.end) }}</template>
      </DemoCard>

      <DemoCard title="Date and time" description="mode=&quot;dateTime&quot; with minutes in 15-minute steps.">
        <EvoDatePicker v-bind="shared" v-model="dateTime" mode="dateTime" :is24hr="is24hr" :rules="{ minutes: { interval: 15 } }" />
        <template #value>
          <label><input v-model="is24hr" type="checkbox" /> 24-hour</label>
          · {{ format(dateTime, true) }}
        </template>
      </DemoCard>

      <DemoCard title="Time only" description="mode=&quot;time&quot; for just the time picker.">
        <EvoDatePicker v-bind="shared" v-model="time" mode="time" />
        <template #value>{{ format(time, true) }}</template>
      </DemoCard>

      <DemoCard title="Input with popover" description="Bind inputValue and inputEvents to your own input; the calendar opens in a popover.">
        <EvoDatePicker v-bind="shared" v-model="inputDate">
          <template #default="{ inputValue, inputEvents }">
            <input type="text" :value="inputValue" placeholder="Pick a date" v-on="inputEvents" />
          </template>
        </EvoDatePicker>
        <template #value>{{ format(inputDate) }}</template>
      </DemoCard>

      <DemoCard title="Range inputs" description="A range picker with separate start and end inputs.">
        <EvoDatePicker v-bind="shared" v-model.range="inputRange">
          <template #default="{ inputValue, inputEvents }">
            <div class="inputs">
              <input type="text" :value="inputValue.start" v-on="inputEvents.start" />
              →
              <input type="text" :value="inputValue.end" v-on="inputEvents.end" />
            </div>
          </template>
        </EvoDatePicker>
        <template #value>{{ format(inputRange?.start) }} → {{ format(inputRange?.end) }}</template>
      </DemoCard>

      <DemoCard title="Model modifiers" description="v-model.string with a custom mask, and v-model.number for a timestamp.">
        <EvoDatePicker v-bind="shared" v-model.string="stringDate" :masks="{ modelValue: 'YYYY-MM-DD' }" />
        <EvoDatePicker v-bind="shared" v-model.number="numberDate" />
        <template #value>string: {{ JSON.stringify(stringDate) }} · number: {{ numberDate }}</template>
      </DemoCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { EvoCalendar, EvoDatePicker } from '@evomark/evo-calendar';
import { computed, ref, watchEffect } from 'vue';
import DemoCard from './DemoCard.vue';

// #region Shared settings
const colors = ['blue', 'gray', 'red', 'orange', 'yellow', 'green', 'teal', 'indigo', 'purple', 'pink'];
const locales = [
  { id: 'en-US', label: 'English (US)' },
  { id: 'en-GB', label: 'English (UK)' },
  { id: 'fr', label: 'Français' },
  { id: 'de', label: 'Deutsch' },
  { id: 'es', label: 'Español' },
  { id: 'ja', label: '日本語' },
];

const color = ref('blue');
const theme = ref<'light' | 'dark' | 'system'>('light');
const locale = ref('en-GB');
const firstDayOfWeek = ref<1 | 2 | 7>(2);

const isDark = computed<boolean | 'system'>(() => (theme.value === 'system' ? 'system' : theme.value === 'dark'));

// Match the page background to the calendar theme
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
const systemDark = ref(prefersDark.matches);
prefersDark.addEventListener('change', (e) => (systemDark.value = e.matches));
watchEffect(() => {
  const dark = theme.value === 'dark' || (theme.value === 'system' && systemDark.value);
  document.documentElement.classList.toggle('dark', dark);
});

const shared = computed(() => ({
  color: color.value,
  isDark: isDark.value,
  locale: locale.value,
  firstDayOfWeek: firstDayOfWeek.value,
}));
// #endregion

// #region Dates relative to today, so the demo always looks populated
const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();
const dayOf = (d: number, monthOffset = 0) => new Date(year, month + monthOffset, d);

const attributes = [
  { key: 'today', highlight: { color: 'purple', fillMode: 'outline' as const }, dates: today },
  { key: 'trip', highlight: true, dates: { start: dayOf(9), end: dayOf(13) }, popover: { label: 'Trip to the coast' } },
  { key: 'dots', dot: 'red', dates: [dayOf(3), dayOf(17), dayOf(24)], popover: { label: 'Dentist' } },
  { key: 'bar', bar: 'green', dates: [dayOf(5), dayOf(19)], popover: { label: 'Team sync' } },
  { key: 'bold', content: { style: { fontWeight: '800', textDecoration: 'underline' } }, dates: dayOf(27) },
];

const repeatingAttributes = [
  { key: 'tuesdays', dot: 'teal', dates: { start: dayOf(1), repeat: { every: [2, 'weeks'] as [number, 'weeks'], weekdays: 3 as const } } },
  { key: 'last-friday', highlight: 'orange', dates: { start: dayOf(1, -6), repeat: { every: 'month' as const, ordinalWeekdays: [-1, 6] } } },
  { key: 'month-start', bar: 'pink', dates: { start: dayOf(1, -6), end: dayOf(3, -6), repeat: { every: 'month' as const } } },
];

const disabledWeekends = [{ repeat: { weekdays: [1, 7] as (1 | 7)[] } }];
const minDate = dayOf(1, -2);
const maxDate = dayOf(0, 3);

const emojis: Record<number, string> = { 1: '🎉', 7: '🏃', 14: '❤️', 21: '🍕', 28: '🎬' };
// #endregion

// #region Date picker values
const date = ref<Date | null>(today);
const range = ref({ start: dayOf(8), end: dayOf(12) });
const is24hr = ref(false);
const dateTime = ref<Date | null>(new Date(year, month, today.getDate(), 14, 30));
const time = ref<Date | null>(new Date(year, month, today.getDate(), 9, 0));
const inputDate = ref<Date | null>(null);
const inputRange = ref({ start: dayOf(15), end: dayOf(18) });
const stringDate = ref<string | null>(null);
const numberDate = ref<number | null>(null);

function format(value: Date | null | undefined, withTime = false) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(locale.value, {
    dateStyle: withTime ? 'medium' : 'full',
    timeStyle: withTime ? 'short' : undefined,
    hour12: withTime ? !is24hr.value : undefined,
  }).format(value);
}
// #endregion
</script>
