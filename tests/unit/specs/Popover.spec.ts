import Popover from '@/components/Popover/Popover.vue';
import { showPopover } from '@/utils/popovers';
import type { Middleware } from '@floating-ui/dom';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

function setup() {
  const target = document.createElement('button');
  document.body.appendChild(target);
  const wrapper = mount(Popover, {
    props: { id: 'test-popover' },
    slots: { default: '<p class="content">Hello</p>' },
    attachTo: document.body,
  });
  return { target, wrapper };
}

describe('Popover', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('positions the popover with Floating UI when shown', async () => {
    const { target, wrapper } = setup();
    showPopover({ id: 'test-popover', target, placement: 'top-start' });
    await flushPromises();
    const el = wrapper.get('.vc-popover-content-wrapper').element as HTMLElement;
    expect(el.style.position).toBe('absolute');
    expect(el.style.transform).toMatch(/^translate\(-?[\d.]+px(, -?[\d.]+px)?\)$/);
    expect(wrapper.find('.content').exists()).toBe(true);
    // Caret classes follow the resolved placement
    expect(wrapper.get('.vc-popover-content').classes()).toContain('direction-top');
    expect(wrapper.get('.vc-popover-caret').classes()).toContain('align-left');
  });

  it('uses fixed positioning when requested', async () => {
    const { target, wrapper } = setup();
    showPopover({ id: 'test-popover', target, positionFixed: true } as any);
    await flushPromises();
    expect((wrapper.get('.vc-popover-content-wrapper').element as HTMLElement).style.position).toBe('fixed');
  });

  it('runs custom middleware, letting a custom flip replace the default', async () => {
    const { target } = setup();
    const calls: string[] = [];
    const spy = (name: string): Middleware => ({
      name,
      fn: ({ x, y }) => {
        calls.push(name);
        return { x, y };
      },
    });
    showPopover({ id: 'test-popover', target, middleware: [spy('flip'), spy('custom')] });
    await flushPromises();
    expect(calls).toContain('custom');
    expect(calls).toContain('flip');
    // Custom middleware runs before flip
    expect(calls.indexOf('custom')).toBeLessThan(calls.indexOf('flip'));
  });

  it('warns once that Popper modifiers are no longer supported', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { target } = setup();
    showPopover({ id: 'test-popover', target, modifiers: [{ name: 'offset' }] });
    showPopover({ id: 'test-popover', target, modifiers: [{ name: 'offset' }] });
    await flushPromises();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('middleware');
  });
});
