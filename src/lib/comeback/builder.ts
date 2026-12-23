/**
 * Answer Builder (browser only). Mount on an element rendered by AnswerBuilder.astro:
 *   const b = mountBuilder(el);  b.onWords((n) => …);  b.load({...})  // to switch question
 * Drafts are saved per course, day and question in localStorage; nothing leaves the device
 * unless the student presses "Get feedback", which sends only the question, frame and answer.
 */
import {
  FRAME_NAMES, MAX_POINTS, MIN_POINTS, POINT_STARTERS, assemble, blocksToText, draftKey, emptyDraft, framesFor,
  store, writingTips, type Block, type BoxDef, type Choice, type Draft, type FrameId,
} from './core';

export interface BuilderConfig {
  course: string;
  dayKey: string;
  question: string;
  frame: FrameId;
  target: [number, number];
  marks?: number;
  terms?: string[];
  choices?: Choice[];
}

const TARGETS: Record<FrameId, [number, number]> = { short: [60, 80], long: [250, 350], peel: [100, 150], terms: [100, 160], case: [150, 220] };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string, attrs: Record<string, string> = {}) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

let uid = 0;

export function mountBuilder(root: HTMLElement) {
  const base: BuilderConfig = JSON.parse(root.dataset.config!);
  let cfg: BuilderConfig = base;
  let choice = 0;
  let boxes: BoxDef[] = [];
  let draft: Draft = emptyDraft(cfg.frame);
  let lastField: HTMLTextAreaElement | HTMLInputElement | null = null;
  const listeners: ((words: number) => void)[] = [];
  const id = `cb${++uid}`;

  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const fields = $('[data-fields]');
  const preview = $('[data-preview]');
  const tipsEl = $('[data-tips]');
  const wordsEl = $('[data-words]');
  const questionEl = $('[data-question]');
  const frameEl = $('[data-frame-name]');
  const choiceWrap = $('[data-choice-wrap]');
  const choiceSel = $<HTMLSelectElement>('[data-choice]');
  const feedback = $('[data-feedback]');
  const printArea = $('[data-print-area]');
  // Printed on its own: moved to the top level so the page around it can be hidden with display:none.
  document.body.append(printArea);
  const status = $('[data-status]');

  const current = () => {
    const c = cfg.choices?.[choice];
    const frame = c?.frame ?? cfg.frame;
    return {
      question: c?.prompt ?? cfg.question,
      frame,
      marks: c?.marks ?? cfg.marks,
      target: c ? TARGETS[frame] : cfg.target,
    };
  };
  const key = () => draftKey(cfg.course, cfg.dayKey, choice);

  function say(text: string) {
    status.textContent = text;
    if (text) setTimeout(() => status.textContent === text && (status.textContent = ''), 2500);
  }

  /* ------------------------------------------------------------ fields */

  function chipRow(starters: string[]) {
    const row = el('div', 'cb-chips', undefined, { role: 'group', 'aria-label': 'Sentence starters' });
    for (const s of starters) {
      const b = el('button', 'cb-chip', s, { type: 'button' });
      b.dataset.starter = s;
      row.append(b);
    }
    return row;
  }

  function textArea(fid: string, label: string, help: string, rows: number, value: string, onInput: (v: string) => void) {
    const wrap = el('div', 'cb-box');
    const lab = el('label', 'cb-label', label, { for: fid });
    const hint = el('p', 'cb-hint', help, { id: `${fid}-h` });
    const ta = el('textarea', 'field cb-ta', undefined, { id: fid, rows: String(rows), 'aria-describedby': `${fid}-h`, placeholder: help, spellcheck: 'true' });
    ta.value = value;
    ta.addEventListener('input', () => onInput(ta.value));
    ta.addEventListener('focus', () => (lastField = ta));
    wrap.append(lab, hint, ta);
    return { wrap, ta };
  }

  function renderFields() {
    const { frame } = current();
    boxes = framesFor(frame, cfg.terms ?? []);
    fields.replaceChildren();
    const first = boxes[0];
    const rest = frame === 'long' ? boxes.slice(1) : boxes.slice(1);
    const add = (b: BoxDef) => {
      const { wrap } = textArea(`${id}-${b.id}`, b.label, b.help, b.rows, draft.boxes[b.id] ?? '', (v) => {
        draft.boxes[b.id] = v;
        changed();
      });
      wrap.append(chipRow(b.starters));
      fields.append(wrap);
    };
    if (first) add(first);
    if (frame === 'long') {
      const list = el('div', 'cb-points');
      draft.points.forEach((p, i) => list.append(pointBox(i, p)));
      fields.append(list);
      const addBtn = el('button', 'btn-ghost cb-add', '+ Add point', { type: 'button' });
      addBtn.disabled = draft.points.length >= MAX_POINTS;
      addBtn.addEventListener('click', () => {
        if (draft.points.length >= MAX_POINTS) return;
        draft.points.push({ heading: '', text: '' });
        renderFields();
        changed();
        fields.querySelector<HTMLInputElement>(`#${id}-ph${draft.points.length - 1}`)?.focus();
      });
      fields.append(addBtn);
    }
    rest.forEach(add);
  }

  function pointBox(i: number, p: { heading: string; text: string }) {
    const wrap = el('div', 'cb-box cb-point');
    const top = el('div', 'cb-point-top');
    const hid = `${id}-ph${i}`;
    top.append(el('label', 'cb-label', `Point ${i + 1}: short heading`, { for: hid }));
    if (i >= MIN_POINTS) {
      const rm = el('button', 'cb-remove', 'Remove', { type: 'button', 'aria-label': `Remove point ${i + 1}` });
      rm.addEventListener('click', () => {
        draft.points.splice(i, 1);
        renderFields();
        changed();
      });
      top.append(rm);
    }
    const head = el('input', 'field cb-head', undefined, { id: hid, type: 'text', placeholder: 'e.g. Empathise', maxlength: '80' }) as HTMLInputElement;
    head.value = p.heading;
    head.addEventListener('input', () => {
      draft.points[i].heading = head.value;
      changed();
    });
    head.addEventListener('focus', () => (lastField = head));
    const { wrap: tw } = textArea(`${id}-pt${i}`, `Point ${i + 1}: explanation`, 'One or two sentences that explain this point.', 3, p.text, (v) => {
      draft.points[i].text = v;
      changed();
    });
    tw.classList.add('cb-sub');
    wrap.append(top, head, tw, chipRow(POINT_STARTERS));
    return wrap;
  }

  // Sentence starters go in at the cursor of the last box used.
  root.addEventListener('mousedown', (e) => {
    if ((e.target as HTMLElement).closest('[data-starter]')) e.preventDefault(); // keep the cursor where it is
  });
  root.addEventListener('click', (e) => {
    const chip = (e.target as HTMLElement).closest<HTMLElement>('[data-starter]');
    if (!chip) return;
    const box = chip.closest('.cb-box');
    const target = (box?.querySelector('textarea') ?? lastField) as HTMLTextAreaElement | null;
    const field = lastField && box?.contains(lastField) ? lastField : target;
    if (!field) return;
    const s = chip.dataset.starter!;
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? start;
    const before = field.value.slice(0, start);
    const after = field.value.slice(end);
    const pre = before && !/\s$/.test(before) ? ' ' : '';
    const insert = `${pre}${s} `;
    field.value = before + insert + after;
    const pos = before.length + insert.length;
    field.focus();
    field.setSelectionRange(pos, pos);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });

  /* ----------------------------------------------------------- preview */

  function renderBlocks(target: HTMLElement, blocks: Block[]) {
    target.replaceChildren();
    for (const b of blocks) {
      if (b.heading) target.append(el('p', 'cb-ph', b.heading));
      if (b.text) target.append(el('p', 'cb-pt', b.text));
    }
  }

  let saveTimer = 0;
  function changed() {
    const { frame, target } = current();
    const blocks = assemble(frame, draft, boxes);
    if (blocks.length) renderBlocks(preview, blocks);
    else preview.replaceChildren(el('p', 'cb-empty', 'Your answer will appear here as you write.'));
    const { tips, words } = writingTips(frame, draft, boxes, target);
    wordsEl.textContent = `${words} word${words === 1 ? '' : 's'} · target ${target[0]}–${target[1]}`;
    tipsEl.replaceChildren(...tips.map((t) => el('li', t.kind === 'good' ? 'cb-tip is-good' : 'cb-tip', t.text)));
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => store.set(key(), draft), 300);
    listeners.forEach((f) => f(words));
  }

  function loadDraft() {
    const { frame } = current();
    const saved = store.get<Draft | null>(key(), null);
    draft = saved && saved.boxes ? { boxes: saved.boxes, points: saved.points?.length ? saved.points : emptyDraft(frame).points } : emptyDraft(frame);
    if (frame === 'long' && draft.points.length < MIN_POINTS) while (draft.points.length < MIN_POINTS) draft.points.push({ heading: '', text: '' });
    const q = current();
    questionEl.textContent = q.question + (q.marks ? ` (${q.marks} marks)` : '');
    frameEl.textContent = FRAME_NAMES[q.frame];
    feedback.hidden = true;
    renderFields();
    changed();
  }

  /* ----------------------------------------------------------- actions */

  const answerText = () => blocksToText(assemble(current().frame, draft, boxes));

  $('[data-copy]').addEventListener('click', async () => {
    const text = answerText();
    if (!text) return say('Write something first.');
    try {
      await navigator.clipboard.writeText(`${current().question}\n\n${text}`);
      say('Copied.');
    } catch {
      say('Copy is blocked here. Select the preview text instead.');
    }
  });

  $('[data-print]').addEventListener('click', () => {
    const q = current();
    printArea.replaceChildren(
      el('p', 'cb-print-brand', 'BizLab Comeback Lab · My practice answer'),
      el('p', 'cb-print-q', q.question + (q.marks ? ` (${q.marks} marks)` : '')),
    );
    const body = el('div');
    renderBlocks(body, assemble(q.frame, draft, boxes));
    printArea.append(body, el('p', 'cb-print-foot', 'Written by me as practice. In the exam, write in your own words by hand.'));
    document.body.classList.add('cb-print');
    const done = () => {
      document.body.classList.remove('cb-print');
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  });

  const resetBtn = $<HTMLButtonElement>('[data-reset]');
  let armed = 0;
  resetBtn.addEventListener('click', () => {
    if (!armed) {
      resetBtn.textContent = 'Tap again to clear';
      armed = window.setTimeout(() => {
        armed = 0;
        resetBtn.textContent = 'Start again';
      }, 3000);
      return;
    }
    clearTimeout(armed);
    armed = 0;
    resetBtn.textContent = 'Start again';
    store.remove(key());
    draft = emptyDraft(current().frame);
    renderFields();
    changed();
    say('Cleared. A fresh start.');
  });

  choiceSel.addEventListener('change', () => {
    store.set(key(), draft);
    choice = Number(choiceSel.value);
    loadDraft();
  });

  /* ---------------------------------------------------------- feedback */

  const fbBtn = $<HTMLButtonElement>('[data-coach]');
  fbBtn.addEventListener('click', async () => {
    const text = answerText();
    const q = current();
    if ((text.match(/\S+/g) ?? []).length < 20) return say('Write at least 20 words first, then ask for feedback.');
    fbBtn.disabled = true;
    fbBtn.textContent = 'Reading your answer…';
    feedback.hidden = false;
    feedback.replaceChildren(el('p', 'cb-fb-wait', 'Your writing coach is reading your answer. This usually takes a few seconds.'));
    try {
      const res = await fetch('/api/comeback-coach', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q.question, frame: q.frame, answer: text }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await res.json().catch(() => ({}))) as {
        mode?: string;
        feedback?: { wellDone: string[]; improve: string[]; sentence: { original: string; improved: string } };
      };
      if (!res.ok || data.mode !== 'ai' || !data.feedback) throw new Error(res.status === 429 ? 'busy' : 'offline');
      const f = data.feedback;
      const list = (title: string, items: string[], cls: string) => {
        const box = el('div', `cb-fb-box ${cls}`);
        box.append(el('p', 'cb-fb-title', title));
        const ul = el('ul');
        items.forEach((t) => ul.append(el('li', '', t)));
        box.append(ul);
        return box;
      };
      const s = el('div', 'cb-fb-box is-sentence');
      s.append(el('p', 'cb-fb-title', 'One sentence, improved'), el('p', 'cb-fb-orig', `You wrote: “${f.sentence.original}”`), el('p', 'cb-fb-new', `Try: “${f.sentence.improved}”`));
      feedback.replaceChildren(
        list('Two things you did well', f.wellDone, 'is-good'),
        list('Two things to improve', f.improve, 'is-improve'),
        s,
        el('p', 'cb-fb-note', 'Feedback from an AI writing coach. Use it to improve your own answer; keep your words your own.'),
      );
    } catch (e) {
      feedback.replaceChildren(
        el('p', 'cb-fb-wait', (e as Error).message === 'busy'
          ? 'Lots of students are asking for feedback right now. Wait a minute and try again. Meanwhile, the tips above still work.'
          : 'Feedback is not available right now (you may be offline). The tips above still work, and your draft is saved.'),
      );
    } finally {
      fbBtn.disabled = false;
      fbBtn.textContent = 'Get feedback';
    }
  });

  /* ------------------------------------------------------------- setup */

  function setup() {
    if (cfg.choices?.length) {
      choiceWrap.hidden = false;
      choiceSel.replaceChildren(...cfg.choices.map((c, i) => el('option', '', `${c.prompt}${c.marks ? ` (${c.marks} marks)` : ''}`, { value: String(i) })));
      choiceSel.value = String(choice);
    } else choiceWrap.hidden = true;
    loadDraft();
  }
  setup();

  return {
    onWords(fn: (words: number) => void) {
      listeners.push(fn);
      fn(writingTips(current().frame, draft, boxes, current().target).words);
    },
    load(next: Partial<BuilderConfig>) {
      store.set(key(), draft);
      cfg = { ...base, ...next };
      choice = 0;
      setup();
    },
  };
}
