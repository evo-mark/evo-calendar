---
title: Welcome
---

# EvoCalendar

Welcome to EvoCalendar, a calendar and date picker plugin for Vue.js.

Features include [weekly views](/calendar/layouts.html#weekly-view), a [simple time picker](/datepicker/time-picker), [repeating date ranges](/calendar/dates.html#repeating-dates) and [time rules](/datepicker/time-rules).

<div class="flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 not-prose">
  <BaseButton url="/getting-started/installation">
    <span>Get Started</span>
    <IconArrowRight class="w-4 h-4 text-accent-200" />
  </BaseButton>
</div>

## Theme

EvoCalendar provides attractive default styling based on simple colors and dark mode.

<Example centered no-code>
  <ThemeColors show-dark-mode />
</Example>

Custom styling with class overrides and css variables are also available.

[Read more](/calendar/theme)

## Layouts

Calendars may be configured to adapt for multiple layouts. For example, weekly calendars can be used in constrained environments.

<Example centered no-code>
  <HomeReminders />
</Example>

Also, calendars can also be configured for multi-row and multi-column layouts.

<Example centered no-code>
  <LayoutsResponsiveExpanded />
</Example>

[Read more](/calendar/layouts)

## Attributes

Decorate calendars with attributes on specified dates or date ranges. They can even be displayed for repeating date patterns.

<Example centered no-code>
  <AttributesIntro />
</Example>

[Read more](/calendar/attributes)

## Date Picker

`VEvoDatePicker` is a feature-rich date picker component implemented as a wrapper for `VEvoCalendar`, which can easily bind to a variety of date formats.

<Example centered no-code>
  <DateWithValue mode="date" />
</Example>

[Read more](/datepicker/basics)

Even date ranges are supported

<Example centered>
  <ModelModifierRange />
</Example>

[Read more](/datepicker/basics#date-ranges)

Time selection is also supported with configurable hour, minute, second and millisecond accuracy.

<Example centered no-code>
  <DateWithValue mode="dateTime" is24hr />
</Example>

[Read more](/datepicker/time-picker)

Flexible rules can also be easily configured to dynamically limit time selection, like afternoon hours and 5-minute increments.

<Example centered no-code>
  <DateRulesObject />
</Example>

[Read more](/datepicker/time-rules)
