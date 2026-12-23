import Calendar from '@/components/Calendar/Calendar.vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { testNavigationMethods, testNavigationProps } from './navigation';
import { testCalendarSlots } from './slots';
import { type CalendarComponent, getDayContentClass } from './utils';

describe('Calendar', () => {
  describe(':props', () => {
    testNavigationProps(ctx => mount(Calendar, ctx));

    it(':nav-popover-placement - follows title position by default', () => {
      const placements = { center: 'bottom', left: 'bottom-start', right: 'bottom-end' } as const;
      Object.entries(placements).forEach(([titlePosition, placement]) => {
        const wrapper = mount(Calendar, { props: { titlePosition: titlePosition as keyof typeof placements } });
        expect((wrapper.vm as unknown as CalendarComponent).navPopoverPlacement).toBe(placement);
      });
    });

    it(':nav-popover-placement - overrides the default placement', () => {
      const wrapper = mount(Calendar, {
        props: { titlePosition: 'left', navPopoverPlacement: 'top-end' },
      });
      expect((wrapper.vm as unknown as CalendarComponent).navPopoverPlacement).toBe('top-end');
    });

    it(':attributes - applies classes and styles from every content attribute on a day', () => {
      const date = new Date(2023, 0, 15);
      const wrapper = mount(Calendar, {
        props: {
          initialPage: { year: 2023, month: 1 },
          attributes: [
            { content: { class: 'first-class', style: { color: 'red', fontWeight: 'bold' } }, dates: [date] },
            { content: { class: 'second-class', style: { color: 'blue' } }, dates: [date] },
          ],
        },
      });
      const dayContent = wrapper.get(getDayContentClass(wrapper.vm as unknown as CalendarComponent, date));
      expect(dayContent.classes()).toContain('first-class');
      expect(dayContent.classes()).toContain('second-class');
      // Later attributes win on conflicting properties
      const { style } = dayContent.element as HTMLElement;
      expect(style.color).toBe('blue');
      expect(style.fontWeight).toBe('bold');
    });
  });

  describe(':accessibility', () => {
    it('labels the header arrows', () => {
      const wrapper = mount(Calendar);
      expect(wrapper.get('.vc-arrow.vc-prev').attributes('aria-label')).toBe('Previous');
      expect(wrapper.get('.vc-arrow.vc-next').attributes('aria-label')).toBe('Next');
    });

    it('labels the navigation popover arrows', async () => {
      const wrapper = mount(Calendar);
      await wrapper.get('.vc-title').trigger('click');
      expect(wrapper.get('.vc-nav-arrow.is-left').attributes('aria-label')).toBe('Previous');
      expect(wrapper.get('.vc-nav-arrow.is-right').attributes('aria-label')).toBe('Next');
    });
  });

  describe(':methods', () => {
    testNavigationMethods(ctx => mount(Calendar, ctx));
  });

  describe(':slots', () => {
    testCalendarSlots(ctx => mount(Calendar, ctx));
  });
});
