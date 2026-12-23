<template>
	<div
		ref="popoverRef"
		class="vc-popover-content-wrapper"
		:class="{ 'is-interactive': isInteractive }"
		@click="onClick"
		@mouseover="onMouseOver"
		@mouseleave="onMouseLeave"
		@focusin="onFocusIn"
		@focusout="onFocusOut"
	>
		<Transition
			:name="`vc-${transition}`"
			appear
			@before-enter="beforeEnter"
			@after-enter="afterEnter"
			@before-leave="beforeLeave"
			@after-leave="afterLeave"
		>
			<div v-if="isVisible" tabindex="-1" :class="`vc-popover-content direction-${direction}`" v-bind="$attrs">
				<slot :direction="direction" :alignment="alignment" :data="data" :hide="hide">
					{{ data }}
				</slot>
				<span :class="['vc-popover-caret', `direction-${direction}`, `align-${alignment}`]" />
			</div>
		</Transition>
	</div>
</template>

<script lang="ts">
import { type Middleware, type Placement, autoUpdate, computePosition, flip, limitShift, shift } from '@floating-ui/dom';
import { computed, defineComponent, nextTick, onMounted, onUnmounted, reactive, ref, toRefs, watch } from 'vue';
import { elementContains, off, omit, on, resolveEl } from '../../utils/helpers';
import type { PopoverEvent, PopoverOptions, PopoverState } from '../../utils/popovers';

let modifiersWarned = false;
function warnModifiersRemoved() {
	if (modifiersWarned) return;
	modifiersWarned = true;
	console.warn('[evo-calendar] Popover `modifiers` (Popper.js) are no longer supported and will be ignored. Use `middleware` (Floating UI) instead.');
}

// Snap to the device pixel grid so translated content stays crisp
function roundByDPR(value: number) {
	const dpr = window.devicePixelRatio || 1;
	return Math.round(value * dpr) / dpr;
}

export default defineComponent({
	inheritAttrs: false,
	props: {
		id: { type: [Number, String, Symbol], required: true },
		showDelay: { type: Number, default: 0 },
		hideDelay: { type: Number, default: 110 },
		boundarySelector: { type: String, default: '' },
	},
	emits: ['before-show', 'after-show', 'before-hide', 'after-hide'],
	setup(props, { emit }) {
		let timeout: number | undefined = undefined;
		const popoverRef = ref<HTMLElement>();
		// The element the popover is currently anchored to, and the autoUpdate cleanup for it
		let referenceEl: Element | null = null;
		let stopAutoUpdate: (() => void) | null = null;

		const state: PopoverState = reactive({
			isVisible: false,
			target: null,
			data: null,
			transition: 'slide-fade',
			placement: 'bottom',
			direction: '',
			positionFixed: false,
			middleware: [],
			isInteractive: true,
			visibility: 'click',
			isHovered: false,
			isFocused: false,
			autoHide: false,
			force: false,
		});

		// Placement after flip/shift, which may differ from the requested `state.placement`
		const resolvedPlacement = ref<Placement>(state.placement);

		function updateDirection(placement?: string) {
			if (placement) state.direction = placement.split('-')[0];
		}

		// Mirrors Popper's defaults (flip, then preventOverflow => shift). Order matters in Floating UI.
		const middleware = computed<Middleware[]>(() => {
			const custom = (state.middleware ?? []).filter(Boolean);
			const find = (name: string) => custom.find((m) => m.name === name);
			return [
				...custom.filter((m) => m.name !== 'flip' && m.name !== 'shift'),
				find('flip') ?? flip(),
				find('shift') ?? shift({ limiter: limitShift() }),
			];
		});

		async function updatePosition() {
			const el = referenceEl;
			const floating = popoverRef.value;
			if (!el || !floating) return;
			const strategy = state.positionFixed ? 'fixed' : 'absolute';
			const { x, y, placement } = await computePosition(el, floating, {
				placement: state.placement,
				strategy,
				middleware: middleware.value,
			});
			// Bail if the popover moved to another target or closed while computing
			if (el !== referenceEl || floating !== popoverRef.value) return;
			Object.assign(floating.style, {
				position: strategy,
				top: '0',
				left: '0',
				transform: `translate(${roundByDPR(x)}px, ${roundByDPR(y)}px)`,
			});
			resolvedPlacement.value = placement;
			updateDirection(placement);
		}

		const alignment = computed(() => {
			const isLeftRight = state.direction === 'left' || state.direction === 'right';
			let alignment = '';
			if (resolvedPlacement.value) {
				const parts = resolvedPlacement.value.split('-');
				if (parts.length > 1) alignment = parts[1];
			}
			if (['start', 'top', 'left'].includes(alignment)) {
				return isLeftRight ? 'top' : 'left';
			}
			if (['end', 'bottom', 'right'].includes(alignment)) {
				return isLeftRight ? 'bottom' : 'right';
			}
			return isLeftRight ? 'middle' : 'center';
		});

		function destroyFloating() {
			stopAutoUpdate?.();
			stopAutoUpdate = null;
			referenceEl = null;
		}

		function setupFloating() {
			nextTick(() => {
				const el = resolveEl(state.target) as Element | null;
				if (!el || !popoverRef.value) return;
				if (referenceEl && referenceEl !== el) destroyFloating();
				if (!stopAutoUpdate) {
					referenceEl = el;
					// Repositions on scroll, resize and layout shifts; runs updatePosition immediately
					stopAutoUpdate = autoUpdate(el, popoverRef.value, updatePosition);
				} else {
					updatePosition();
				}
			});
		}

		function updateState(newState: Partial<PopoverState & PopoverOptions>) {
			if (newState.modifiers != null) warnModifiersRemoved();
			Object.assign(state, omit(newState, 'force', 'modifiers'));
		}

		function setTimer(delay: number, fn: () => void) {
			window.clearTimeout(timeout);
			if (delay > 0) {
				timeout = window.setTimeout(fn, delay);
			} else {
				fn();
			}
		}

		function isCurrentTarget(target: unknown) {
			if (!target || !referenceEl) return false;
			return resolveEl(target) === referenceEl;
		}

		async function show(opts: Partial<PopoverOptions> = {}) {
			if (state.force) return;
			if (opts.force) state.force = true;

			setTimer(opts.showDelay ?? props.showDelay, () => {
				if (state.isVisible) {
					state.force = false;
				}
				updateState({
					...opts,
					isVisible: true,
				});
				setupFloating();
			});
		}

		function hide(opts: Partial<PopoverOptions> = {}) {
			if (!referenceEl) return;
			if (opts.target && !isCurrentTarget(opts.target)) return;

			if (state.force) return;
			if (opts.force) state.force = true;

			setTimer(opts.hideDelay ?? props.hideDelay, () => {
				if (!state.isVisible) state.force = false;
				state.isVisible = false;
			});
		}

		function toggle(opts: Partial<PopoverOptions> = {}) {
			if (opts.target == null) return;
			if (state.isVisible && isCurrentTarget(opts.target)) {
				hide(opts);
			} else {
				show(opts);
			}
		}

		function onDocumentClick(e: CustomEvent) {
			if (!referenceEl || !popoverRef.value) return;
			// Don't hide if target element is contained within popover ref or content
			const target = e.target as Node;
			if (elementContains(popoverRef.value, target) || elementContains(referenceEl, target)) {
				return;
			}
			// Hide the popover
			hide({ force: true });
		}

		function onDocumentKeydown(e: KeyboardEvent) {
			if (e.key === 'Esc' || e.key === 'Escape') {
				hide();
			}
		}

		function onDocumentShowPopover({ detail }: PopoverEvent) {
			if (!detail.id || detail.id !== props.id) return;
			show(detail);
		}

		function onDocumentHidePopover({ detail }: PopoverEvent) {
			if (!detail.id || detail.id !== props.id) return;
			hide(detail);
		}

		function onDocumentTogglePopover({ detail }: PopoverEvent) {
			if (!detail.id || detail.id !== props.id) return;
			toggle(detail);
		}

		function addEvents() {
			on(document, 'keydown', onDocumentKeydown);
			on(document, 'click', onDocumentClick);
			on(document, 'show-popover', onDocumentShowPopover);
			on(document, 'hide-popover', onDocumentHidePopover);
			on(document, 'toggle-popover', onDocumentTogglePopover);
		}

		function removeEvents() {
			off(document, 'keydown', onDocumentKeydown);
			off(document, 'click', onDocumentClick);
			off(document, 'show-popover', onDocumentShowPopover);
			off(document, 'hide-popover', onDocumentHidePopover);
			off(document, 'toggle-popover', onDocumentTogglePopover);
		}

		function beforeEnter(el: Element) {
			emit('before-show', el);
		}

		function afterEnter(el: Element) {
			state.force = false;
			emit('after-show', el);
		}

		function beforeLeave(el: Element) {
			emit('before-hide', el);
		}

		function afterLeave(el: Element) {
			state.force = false;
			destroyFloating();
			emit('after-hide', el);
		}

		function onClick(e: MouseEvent) {
			e.stopPropagation();
		}

		function onMouseOver() {
			state.isHovered = true;
			if (state.isInteractive && ['hover', 'hover-focus'].includes(state.visibility)) {
				show();
			}
		}

		function onMouseLeave() {
			state.isHovered = false;
			if (!referenceEl) return;
			if (
				state.autoHide &&
				!state.isFocused &&
				referenceEl !== document.activeElement &&
				['hover', 'hover-focus'].includes(state.visibility)
			) {
				hide();
			}
		}

		function onFocusIn() {
			state.isFocused = true;
			if (state.isInteractive && ['focus', 'hover-focus'].includes(state.visibility)) {
				show();
			}
		}

		function onFocusOut(e: FocusEvent) {
			if (
				['focus', 'hover-focus'].includes(state.visibility) &&
				(!e.relatedTarget || !elementContains(popoverRef.value!, e.relatedTarget as Node))
			) {
				state.isFocused = false;
				if (!state.isHovered && state.autoHide) hide();
			}
		}

		watch(
			() => state.placement,
			(placement) => {
				resolvedPlacement.value = placement;
				updateDirection(placement);
			},
			{ immediate: true },
		);

		onMounted(() => {
			addEvents();
		});

		onUnmounted(() => {
			destroyFloating();
			removeEvents();
		});

		return {
			...toRefs(state),
			popoverRef,
			alignment,
			hide,
			setupFloating,
			beforeEnter,
			afterEnter,
			beforeLeave,
			afterLeave,
			onClick,
			onMouseOver,
			onMouseLeave,
			onFocusIn,
			onFocusOut,
		};
	},
});
</script>

<style lang="css">
.vc-popover-content-wrapper {
	--popover-horizontal-content-offset: 8px;
	--popover-vertical-content-offset: 10px;
	--popover-caret-horizontal-offset: 18px;
	--popover-caret-vertical-offset: 8px;

	position: absolute;
	top: 0;
	left: 0;
	display: block;
	outline: none;
	z-index: 10;
	&:not(.is-interactive) {
		pointer-events: none;
	}
}

.vc-popover-content {
	position: relative;
	color: var(--vc-popover-content-color);
	font-weight: var(--vc-font-medium);
	background-color: var(--vc-popover-content-bg);
	border: 1px solid;
	border-color: var(--vc-popover-content-border);
	border-radius: var(--vc-rounded-lg);
	padding: 4px;
	outline: none;
	z-index: 9999;
	box-shadow: var(--vc-shadow-lg);
	&.direction-bottom {
		margin-top: var(--popover-vertical-content-offset);
	}
	&.direction-top {
		margin-bottom: var(--popover-vertical-content-offset);
	}
	&.direction-left {
		margin-right: var(--popover-horizontal-content-offset);
	}
	&.direction-right {
		margin-left: var(--popover-horizontal-content-offset);
	}
}

.vc-popover-caret {
	content: '';
	position: absolute;
	display: block;
	width: 12px;
	height: 12px;
	border-top: inherit;
	border-left: inherit;
	background-color: inherit;
	z-index: -1;
	&.direction-bottom {
		top: 0;
		&.align-left {
			transform: translateY(-50%) rotate(45deg);
		}
		&.align-center {
			transform: translateX(-50%) translateY(-50%) rotate(45deg);
		}
		&.align-right {
			transform: translateY(-50%) rotate(45deg);
		}
	}
	&.direction-top {
		top: 100%;
		&.align-left {
			transform: translateY(-50%) rotate(-135deg);
		}
		&.align-center {
			transform: translateX(-50%) translateY(-50%) rotate(-135deg);
		}
		&.align-right {
			transform: translateY(-50%) rotate(-135deg);
		}
	}
	&.direction-left {
		left: 100%;
		&.align-top {
			transform: translateX(-50%) rotate(135deg);
		}
		&.align-middle {
			transform: translateY(-50%) translateX(-50%) rotate(135deg);
		}
		&.align-bottom {
			transform: translateX(-50%) rotate(135deg);
		}
	}
	&.direction-right {
		left: 0;
		&.align-top {
			transform: translateX(-50%) rotate(-45deg);
		}
		&.align-middle {
			transform: translateY(-50%) translateX(-50%) rotate(-45deg);
		}
		&.align-bottom {
			transform: translateX(-50%) rotate(-45deg);
		}
	}
	&.align-left {
		left: var(--popover-caret-horizontal-offset);
	}
	&.align-center {
		left: 50%;
	}
	&.align-right {
		right: var(--popover-caret-horizontal-offset);
	}
	&.align-top {
		top: var(--popover-caret-vertical-offset);
	}
	&.align-middle {
		top: 50%;
	}
	&.align-bottom {
		bottom: var(--popover-caret-vertical-offset);
	}
}
</style>
