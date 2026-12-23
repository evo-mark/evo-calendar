---
title: 'Layouts'
---

# Layouts

## Full Width

To expand the component to the full width of its container, set the `expanded` prop.

<Example>
  <VEvoCalendar expanded/>
</Example>

```html
<VEvoCalendar expanded />
```

## Title Positioning

To make the title header left or right aligned, use the `title-position` prop.

### Left Aligned

<Example centered>
  <VEvoCalendar title-position="left" />
</Example>

```html
<VEvoCalendar title-position="left" />
```

### Right Aligned

<Example centered>
  <VEvoCalendar title-position="right" />
</Example>

```html
<VEvoCalendar title-position="right" />
```

## Weekly View

Set the `view` prop to display the calendar in 'weekly' view.

<Example centered>
  <VEvoCalendar view="weekly" />
</Example>

```html
<VEvoCalendar view="weekly" />
```

## Weeknumbers

### Left

Show week numbers by setting the `show-weeknumbers` prop.

<Example centered>
  <VEvoCalendar show-weeknumbers />
</Example>

```html
<VEvoCalendar show-weeknumbers />
```

By default, this will display the numbers on the left side within the calendar pane.

The `show-weeknumbers` can also be assigned to left and outside positions.

### Left Outside

<Example centered>
  <VEvoCalendar show-weeknumbers="left-outside" />
</Example>

```html
<VEvoCalendar show-weeknumbers="left-outside" />
```

### Right

<Example centered>
  <VEvoCalendar show-weeknumbers="right" />
</Example>

```html
<VEvoCalendar show-weeknumbers="right" />
```

### Right Outside

<Example centered>
  <VEvoCalendar show-weeknumbers="right-outside" />
</Example>

```html
<VEvoCalendar show-weeknumbers="right-outside" />
```

### ISO Weeknumbers

To show ISO week numbers, use the `show-iso-weeknumbers` prop with the same convention as `show-weeknumbers`. If both are assigned, the `show-weeknumbers` prop takes precendence.

Since ISO weeks start on Monday, it makes sense to also set Monday as the first day of the week when setting `show-iso-weeknumbers`.

<Example centered>
  <VEvoCalendar :first-day-of-week="2" show-iso-weeknumbers />
</Example>

```html
<VEvoCalendar :first-day-of-week="2" show-iso-weeknumbers />
```

<BaseAlert warning>

For the ISO week date standard (ISO-8601), weeks start on Monday and end on Sunday. If the `firstDayOfWeek` setting is different (U.S. default), this could result in 2 weeks displaying the same week number for certain months.
</BaseAlert>

## Trim Weeks

By default, calendar panes always displays the maximum number of weeks in a month, even if the max week does not contain any days in the current month displayed.

This is to ensure user interface consistency and prevents the calendar height from always changing as the user navigates months.

However, these empty weeks can be 'trimmed' by setting the `trim-weeks` prop.

<Example centered>
  <VEvoCalendar trim-weeks />
</Example>

```html
<VEvoCalendar trim-weeks>
```

## Footer

A `footer` slot may be used to insert content below the primary calendar content.

<Example centered>
  <LayoutsFooterCalendar />
</Example>

```vue
<template>
  <VEvoCalendar ref="calendar">
    <template #footer>
      <div class="w-full px-4 pb-3">
        <button
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold w-full px-3 py-1 rounded-md"
          @click="moveToday"
        >
          Today
        </button>
      </div>
    </template>
  </VEvoCalendar>
</template>

<script setup>
import { ref } from 'vue';

const calendar = ref(null);

function moveToday() {
  calendar.value.move(new Date());
}
</script>
```

The slot may also be applied to date pickers.

<Example centered>
  <LayoutsFooterDatePicker />
</Example>

## Multiple Rows & Columns

Use the `rows` and `columns` props to create multi-row and multi-column static layouts.

<Example centered>
  <VEvoCalendar :rows="2"/>
</Example>

```html
<VEvoCalendar :rows="2" />
```

## Responsive Layouts

To create responsive layouts, you can bind to computed `rows` or `columns` using your own logic, or install a 3rd-party plugin like [`vue-screen-utils`](https://github.com/nathanreyes/vue-screen-utils) that can create dynamic computed properties based on media queries or `ResizeObserver`.

For this example, we can use the `mapCurrent` function exported by [`vue-screen-utils`](https://github.com/nathanreyes/vue-screen-utils) to display 2 `columns` for large screens.

<Example centered>
  <LayoutsResponsive />
</Example>

```vue
<template>
  <VEvoCalendar :columns="columns" />
</template>
<script setup>
import { useScreens } from 'vue-screen-utils';

const { mapCurrent } = useScreens({ xs: '0px', sm: '640px', md: '768px', lg: '1024px' });
const columns = mapCurrent({ lg: 2 }, 1);
</script>
```

Next, for mobile layouts, we can expand the pane width to fill its container.

<Example centered>
  <LayoutsResponsiveExpanded />
</Example>

```vue
<template>
  <VEvoCalendar :columns="columns" :expanded="expanded" />
</template>
<script setup>
import { useScreens } from 'vue-screen-utils';

const { mapCurrent } = useScreens({
  xs: '0px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
});
const columns = mapCurrent({ lg: 2 }, 1);
const expanded = mapCurrent({ lg: false }, true);
</script>
```

Read more about [`vue-screen-utils`](https://github.com/nathanreyes/vue-screen-utils) for more options.