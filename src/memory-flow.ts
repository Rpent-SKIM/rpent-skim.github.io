import { paintFragments } from './memory-fragments';
import type { MotionRuntime, SceneImage } from './site-motion';
import { keyframes, memoryState } from './tabletop-memory';

type MemoryState = ReturnType<typeof memoryState>;
const status = { pending: 'Upcoming', current: 'Current', kept: 'Retained', dropped: 'Dropped' };
export function createMemoryFlow(root: HTMLElement, images: SceneImage[], motion: MotionRuntime) {
  const section = root.querySelector<HTMLElement>('#memory-flow')!;
  const methods = [...section.querySelectorAll<HTMLElement>('[data-flow-method]')].map(element => ({
    strategy: Number(element.dataset.flowMethod),
    board: element.querySelector<HTMLElement>('.memory-flow-board')!,
    count: element.querySelector<HTMLElement>('.memory-flow-count')!,
    stack: element.querySelector<HTMLElement>('.memory-flow-stack')!,
    deck: element.querySelector<HTMLElement>('.memory-flow-deck')!,
    states: [] as MemoryState[],
    records: [...element.querySelectorAll<HTMLElement>('[data-flow-record]')].map((record, index) => {
      const image = record.querySelector('img')!;
      image.src = images[index].thumbnail;
      return { element: record, image, canvas: record.querySelector('canvas')! };
    }),
  }));
  let stage = -1;
  let windowSize = 3;
  let complete = false;
  let fragmentRequest = 0;

  function dissolve(departing: typeof methods[number]['records']) {
    if (!departing.length) return;
    function clear() {
      departing.forEach(({ element, canvas }) => {
        canvas.hidden = true;
        element.classList.remove('is-dissolving');
      });
    }
    const start = performance.now();
    departing.forEach(({ element, image, canvas }) => {
      element.classList.add('is-dissolving');
      paintFragments(canvas, image, 0);
      canvas.hidden = false;
    });
    function frame(now: number) {
      const elapsed = (now - start) / 920;
      if (elapsed >= 1 || motion.paused) { clear(); return; }
      departing.forEach(({ image, canvas }) => paintFragments(canvas, image, elapsed));
      fragmentRequest = requestAnimationFrame(frame);
    }
    fragmentRequest = requestAnimationFrame(frame);
  }

  function assemble(method: typeof methods[number], retained: number[], animate: boolean) {
    method.stack.hidden = false;
    const destination = method.deck.getBoundingClientRect();
    method.deck.replaceChildren(...retained.map((record, rank) => {
      const image = document.createElement('img');
      image.className = 'memory-flow-layer';
      image.src = images[record].thumbnail;
      image.alt = '';
      image.dataset.stackRecord = String(record);
      const offset = rank - (retained.length - 1) / 2;
      const angle = rank === 0 ? 0 : (rank % 2 === 0 ? -1 : 1) * (2 + rank * .45);
      image.style.setProperty('--pile-rest', `translate(${offset * 8}px, ${offset * 4}px) rotate(${angle}deg)`);
      image.style.setProperty('--pile-layer', String(retained.length - rank));
      if (animate && destination.width > 0) {
        const source = method.records[record].image.getBoundingClientRect();
        image.style.setProperty('--pile-start', `translate(${source.left - destination.left}px, ${source.top - destination.top}px) scale(${source.width / destination.width})`);
        image.style.setProperty('--pile-delay', `${rank * 65}ms`);
        image.classList.add('memory-flow-layer-in');
      }
      return image;
    }));
  }

  return (nextStage: number, nextWindow: number, finished: boolean) => {
    if (stage === nextStage && windowSize === nextWindow && complete === finished) return;
    cancelAnimationFrame(fragmentRequest);
    const advance = !finished && nextStage === stage + 1 && nextWindow === windowSize;
    const assembleNow = finished && !complete;
    stage = nextStage;
    windowSize = nextWindow;
    complete = finished;
    const departing: typeof methods[number]['records'] = [];
    methods.forEach(method => {
      const inView = method.board.getBoundingClientRect();
      const animate = !motion.paused && inView.bottom > 0 && inView.top < innerHeight;
      const nextStates = method.records.map((_, index) => memoryState(method.strategy, stage, index, windowSize));
      const retained = nextStates.flatMap((state, index) => state === 'kept' || state === 'current' ? [index] : []);
      if (animate && advance) {
        departing.push(...method.records.filter(({ image }, index) => nextStates[index] === 'dropped'
          && (method.states[index] === 'kept' || method.states[index] === 'current') && image.complete && image.naturalWidth > 0));
      }
      method.records.forEach(({ element, canvas }, index) => {
        const state = nextStates[index];
        element.dataset.state = state;
        element.setAttribute('aria-label', `${keyframes[index].title} · ${(index * 3.6).toFixed(1)} s · ${status[state]}`);
        element.classList.remove('is-dissolving');
        canvas.hidden = true;
      });
      method.states = nextStates;
      method.count.textContent = complete
        ? `${retained.length} / ${method.records.length} in final stack`
        : `${retained.length} / ${stage + 1} in context`;
      if (complete) assemble(method, retained, animate && assembleNow);
      else {
        method.stack.hidden = true;
        method.deck.replaceChildren();
      }
      method.board.dataset.phase = complete ? 'stack' : 'timeline';
    });
    dissolve(departing);
  };
}
