/**
 * Avo's sandbox prompt bar, standing on its own.
 *
 * Ported from avogram-waitlist/app/sandbox-lab — PromptPanel.tsx and
 * JobPalette.tsx — with React, framer-motion and Hugeicons taken out and
 * nothing else moved: the same operations table, the same rules about what an
 * attached image means the job is, the same prices off the same catalogue.
 *
 * React kept the panel honest by rebuilding it from state; a custom element has
 * to say which part goes stale when. Every region below carries a signature of
 * what it draws, and `sync` rebuilds only the regions whose signature moved.
 * Two things are never rebuilt — the prompt field and the palette's search
 * field — because rebuilding the node you are typing into takes the caret with
 * it. The two lists that must not jump (a row's tick, a row's highlight) are
 * touched in place for the same reason.
 */

import { models as catalogue } from './data.js';
import { icon } from './icons.js';
import {
  capabilitiesOf, filterModels, formatPrice, groupByOwner, modelsFor, priceForRun,
  priceForRuns, referenceIssue, referenceOperation, runFor, settleOption, settleSelection, sortModels,
} from './models.js';

// `op` is the gateway's own operation name, which is what narrows the model
// list. The gateway publishes no operation list for image and speech models,
// so those stay open; `source` marks the operations that run off the gateway
// entirely, and they list what that source gives us and nothing else.
const OPERATIONS = {
  Image: [
    { label: 'Text to Image' },
    { label: 'Edit Image', inputs: ['Image'] },
    { label: 'Edit Multi Images', inputs: ['Images'], multiple: true },
    { label: 'Upscale', inputs: ['Image'], prompt: false, scale: true, source: 'fal' },
    { label: 'Remove Background', inputs: ['Image'], prompt: false, source: 'fal' },
  ],
  Video: [
    { label: 'Text to Video', op: 'text-to-video' },
    { label: 'Image to Video', op: 'image-to-video', inputs: ['Start image'] },
    { label: 'Reference to Video', op: 'reference-to-video', inputs: ['Reference images'], multiple: true },
    { label: 'Start End Frame', op: 'first-last-frame', inputs: ['Start frame', 'End frame'] },
    { label: 'Upscale', inputs: ['Video'], prompt: false, scale: true, source: 'fal' },
    { label: 'Remove Background', inputs: ['Video'], prompt: false, source: 'fal' },
  ],
  Audio: [
    { label: 'Text to Music', source: 'fal' },
    { label: 'Text to Speech', op: 'text-to-speech' },
    { label: 'Text to Sound Effects', source: 'fal' },
    // Last, and the only audio operation that takes a file. A medium whose
    // first operation wants an upload grows the panel the moment you switch to
    // it, which is why Audio used to jump and the other three did not.
    { label: 'Video to Audio', inputs: ['Video'], source: 'fal' },
  ],
  '3D': [
    { label: 'Text to 3D', op: 'text-to-3d' },
    { label: 'Image to 3D', op: 'image-to-3d', inputs: ['Image'], prompt: false },
    { label: 'Multi Image to 3D', op: 'image-to-3d', inputs: ['Images'], multiple: true, prompt: false },
  ],
};

const MEDIA = ['Image', 'Video', 'Audio', '3D'];
const MEDIA_ICON = { Image: 'image', Video: 'video', Audio: 'audio', '3D': 'cube' };
const SORTS = [{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price' }, { key: 'new', label: 'New' }];
const RATIOS = ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3'];
const ROLES = [['reference', 'Reference'], ['start', 'Start image'], ['end', 'End image'], ['unused', 'Not used']];

const safe = value => String(value).replace(/[&<>"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[character]));
/** randomUUID is a secure-context call, and this file is opened from disk as
 *  often as it is served. */
const uid = () => crypto.randomUUID?.() ?? `id-${Math.random().toString(36).slice(2)}`;

class AvoPalette extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <link rel="stylesheet" href="${new URL('./palette.css?v=field', import.meta.url).href}">
      <div class="dock">
        <form class="panel">
          <div class="inputs" hidden></div>
          <p class="inputMessage" role="status" hidden></p>
          <div class="promptRow">
            <textarea class="prompt" rows="1" aria-label="Prompt" placeholder="Describe what you imagine…"></textarea>
          </div>
          <div class="toolbar">
            <div class="authoring">
              <div class="picker">
                <button class="operation jobTrigger" type="button" aria-haspopup="dialog" aria-expanded="false"></button>
              </div>
              <button class="attachButton" type="button" aria-label="Add reference images" title="Add images · drop or paste here">${icon('add', 18)}</button>
              <input class="hiddenInput" type="file" tabindex="-1" aria-label="Reference images" accept="image/*" multiple>
            </div>
            <div class="actions"></div>
          </div>
        </form>
      </div>`;

    const $ = selector => root.querySelector(selector);
    const panel = $('.panel');
    const inputsRegion = $('.inputs');
    const message = $('.inputMessage');
    const promptField = $('.prompt');
    const attachButton = $('.attachButton');
    const referenceInput = $('.hiddenInput');
    const picker = $('.picker');
    const trigger = $('.jobTrigger');
    const actions = $('.actions');

    const state = {
      medium: 'Image',
      selected: { Image: 0, Video: 0, Audio: 0, '3D': 0 },
      chosen: {},                 // operation key → model ids
      files: {},                  // `${medium}:${input label}` → attachments
      references: [],             // { id, file, role, url, width }
      attachmentError: '',
      scales: {},
      ratios: { Image: '1:1', Video: '16:9' },
      audio: true,
      copies: 1,
      duration: undefined,
      resolution: undefined,
      open: false,
      query: '',
      freeOnly: false,
      sort: 'name',
      // -1 is "nothing is current". The list opens that way: a highlight that
      // no one asked for reads as a hover that isn't there. The pointer lights
      // a row while it is over one, the arrows take over from where it left off.
      active: -1,
    };

    let shown = [];               // the rows the palette is showing, in order
    let pointing = false;
    let dragDepth = 0;
    let searchField = null;

    // ---- what the state adds up to ----

    const view = () => {
      const operation = OPERATIONS[state.medium][state.selected[state.medium]];
      const key = `${state.medium}:${operation.label}`;
      const usesReferences = state.medium === 'Image' || (state.medium === 'Video' && !operation.inputs?.includes('Video'));
      const issue = usesReferences ? referenceIssue(state.medium, operation.label, state.references) : null;
      const runnableBy = item => modelsFor(catalogue, state.medium, item.op).filter(model => !item.source || model.source === item.source);
      const available = runnableBy(operation);
      const selection = settleSelection(available, state.chosen[key]);
      const capabilities = capabilitiesOf(selection);
      const seconds = settleOption(capabilities.durations, state.duration);
      const resolution = settleOption(capabilities.resolutions, state.resolution);
      const run = { seconds, resolution, audio: state.audio, characters: promptField.value.trim().length };
      const hasInputs = usesReferences ? !issue : operation.inputs?.every(label => state.files[`${state.medium}:${label}`]?.length);
      return {
        operation, key, usesReferences, issue, runnableBy, available, selection, capabilities,
        seconds, resolution, run, hasInputs,
        price: priceForRuns(selection, run, state.copies),
        canSubmit: !issue && selection.length > 0 && (!operation.inputs || hasInputs) && (operation.prompt === false || Boolean(promptField.value.trim())),
      };
    };

    /** Rebuild a region only when what it draws has moved. */
    const region = (node, signature, draw) => {
      if (node.dataset.sig === signature) return false;
      node.dataset.sig = signature;
      node.innerHTML = draw();
      return true;
    };

    // ---- the attachments ----

    function attachImages(incoming, preferredRole) {
      if (!incoming.length) return;
      const { operation } = view();
      const images = incoming.filter(file => file.type.startsWith('image/'));
      if (!images.length) { state.attachmentError = 'Please choose an image file.'; sync(); return; }
      const next = [...state.references];
      for (const file of images) {
        let role = preferredRole ?? 'reference';
        if (!preferredRole && state.medium === 'Video') {
          if (operation.label === 'Start End Frame') role = !next.some(image => image.role === 'start') ? 'start' : !next.some(image => image.role === 'end') ? 'end' : 'unused';
          else if (operation.label === 'Image to Video') role = next.some(image => image.role === 'start') ? 'unused' : 'start';
        }
        next.push({ id: uid(), file, role, url: URL.createObjectURL(file), width: 108 });
      }
      resolveImages(next);
      // Keep an explicitly chosen two-frame workflow while its second upload is
      // still missing; otherwise the next file would become an unused image.
      if (state.medium === 'Video' && operation.label === 'Start End Frame' && next.some(image => image.role === 'start') && !next.some(image => image.role === 'end')) {
        state.selected.Video = OPERATIONS.Video.findIndex(item => item.label === 'Start End Frame');
      }
      if (images.length !== incoming.length) state.attachmentError = 'Only image files were added.';
      sync();
    }

    function resolveImages(next) {
      // By id, not by identity: changing a role rewrites the object, and an
      // object that is gone by identity is still the same still on screen.
      for (const image of state.references) if (!next.some(item => item.id === image.id)) URL.revokeObjectURL(image.url);
      state.references = next;
      state.attachmentError = '';
      const { operation, usesReferences } = view();
      if ((state.medium === 'Image' && !['Upscale', 'Remove Background'].includes(operation.label)) || (state.medium === 'Video' && usesReferences)) {
        const label = referenceOperation(state.medium, next);
        state.selected[state.medium] = OPERATIONS[state.medium].findIndex(item => item.label === label);
      }
    }

    function switchMedium(next) {
      state.medium = next;
      state.attachmentError = '';
      if ((next === 'Image' || next === 'Video') && state.references.length) {
        const current = OPERATIONS[next][state.selected[next]];
        if (!['Upscale', 'Remove Background'].includes(current.label)) {
          const label = referenceOperation(next, state.references);
          state.selected[next] = OPERATIONS[next].findIndex(item => item.label === label);
        }
      }
    }

    const attachmentsFor = label => state.files[`${state.medium}:${label}`] ?? [];

    // ---- drawing ----

    const previewMarkup = attachment => `
      <div class="preview" style="width:${attachment.width}px">
        ${attachment.file.type.startsWith('video/')
          ? `<video src="${attachment.url}" muted playsinline preload="metadata" data-fit="${attachment.id}"></video><span class="videoBadge" aria-hidden="true">▶</span>`
          : `<img src="${attachment.url}" alt="${safe(attachment.file.name)}" data-fit="${attachment.id}">`}
        <button class="removePreview" type="button" title="Remove" aria-label="Remove ${safe(attachment.file.name)}" data-remove="${attachment.id}" data-input="${safe(attachment.input ?? '')}">×</button>
      </div>`;

    const scaleMarkup = key => `
      <label class="scale">Scale
        <select data-scale aria-label="Scale">
          ${['2', '4'].map(value => `<option value="${value}"${(state.scales[key] ?? '2') === value ? ' selected' : ''}>${value}×</option>`).join('')}
        </select>
      </label>`;

    const drawInputs = ({ operation, key, usesReferences }) => {
      if (usesReferences && state.references.length) {
        return state.references.map(image => `
          <div class="referenceCard">
            ${previewMarkup(image)}
            ${state.medium === 'Video' ? `<select class="referenceRole" data-role="${image.id}" aria-label="Role for ${safe(image.file.name)}">
              ${ROLES.map(([value, label]) => `<option value="${value}"${image.role === value ? ' selected' : ''}>${label}</option>`).join('')}
            </select>` : ''}
          </div>`).join('') + (operation.scale ? scaleMarkup(key) : '');
      }
      if (!operation.inputs || usesReferences) return usesReferences && operation.scale ? scaleMarkup(key) : '';
      return operation.inputs.map(label => {
        const attached = attachmentsFor(label);
        return `
          <div class="attachment${attached.length ? ' hasPreview' : ''}">
            ${attached.length ? `<div class="previews">${attached.map(previewMarkup).join('')}</div>` : ''}
            ${!attached.length || operation.multiple ? `<label class="upload">
              <input type="file" data-input="${safe(label)}" aria-label="${attached.length ? `Add ${safe(label)}` : `Upload ${safe(label)}`}" accept="${label === 'Video' ? 'video/*' : 'image/*'}"${operation.multiple ? ' multiple' : ''}>
              <span>${attached.length ? '+ Add more' : `+ ${safe(label)}`}</span>
            </label>` : ''}
          </div>`;
      }).join('') + (operation.scale ? scaleMarkup(key) : '');
    };

    const drawTrigger = ({ operation, selection }) => {
      const label = selection.length > 1 ? `<strong>${selection.length}</strong> models` : selection.length === 1 ? safe(selection[0].name) : 'No model';
      return `${icon(MEDIA_ICON[state.medium], 13)}
        <span class="jobOperation">${safe(operation.label)}</span>
        <span class="jobModel">${label}</span>
        ${icon('chevron', 12, 1.75, state.open ? ' class="chevronOpen"' : '')}`;
    };

    const drawActions = ({ operation, capabilities, seconds, resolution }) => {
      const ratio = state.ratios[state.medium];
      const parts = [];
      if ((state.medium === 'Image' || state.medium === 'Video') && operation.prompt !== false) {
        const [width, height] = ratio.split(':').map(Number);
        parts.push(`<label class="setting" title="Aspect ratio">
          <span class="ratioIcon" style="width:${13 * Math.min(1, width / height)}px; aspect-ratio:${width}/${height}" aria-hidden="true"></span>
          <span class="settingValue">${ratio}</span>
          <select data-set="ratio" aria-label="Aspect ratio">${RATIOS.map(value => `<option${value === ratio ? ' selected' : ''}>${value}</option>`).join('')}</select>
          ${icon('chevron', 11, 1.5)}
        </label>`);
      }
      if (capabilities.audio && operation.prompt !== false) {
        parts.push(`<button class="setting" type="button" data-toggle="audio" aria-label="Generate audio" title="${state.audio ? 'Audio on' : 'Audio off'}" aria-pressed="${state.audio}">${icon(state.audio ? 'volumeOn' : 'volumeOff', 14)}</button>`);
      }
      if (resolution) {
        parts.push(`<label class="setting" title="Resolution">
          ${icon('resize', 13)}<span class="settingValue">${resolution}</span>
          <select data-set="resolution" aria-label="Resolution">${capabilities.resolutions.map(value => `<option${value === resolution ? ' selected' : ''}>${value}</option>`).join('')}</select>
          ${icon('chevron', 11, 1.5)}
        </label>`);
      }
      if (seconds !== undefined) {
        parts.push(`<label class="setting" title="Duration">
          ${icon('clock', 13)}<span class="settingValue">${seconds}s</span>
          <select data-set="duration" aria-label="Video duration">${capabilities.durations.map(value => `<option value="${value}"${value === seconds ? ' selected' : ''}>${value}s</option>`).join('')}</select>
          ${icon('chevron', 11, 1.5)}
        </label>`);
      }
      parts.push(`<label class="setting" title="Runs per model">
        ${icon('copy', 13)}<span class="settingValue">${state.copies}x</span>
        <select data-set="copies" aria-label="Runs per model">${[1, 2, 3, 4].map(value => `<option value="${value}"${value === state.copies ? ' selected' : ''}>${value}x</option>`).join('')}</select>
        ${icon('chevron', 11, 1.5)}
      </label>`);
      parts.push(`<button class="submit" type="submit">${icon('send', 13)}Generate<span class="submitPrice"></span></button>`);
      return parts.join('');
    };

    // ---- the palette ----

    const drawRows = ({ selection, run }) => {
      const ids = selection.map(model => model.id);
      const groups = state.sort === 'name' ? groupByOwner(shown) : [{ owner: '', models: shown }];
      let index = -1;
      const list = groups.map(group => `
        <div>
          ${group.owner ? `<p class="groupHead">${safe(group.owner)}</p>` : ''}
          ${group.models.map(model => {
            index += 1;
            return `<div class="paletteRow" id="model-${index}" data-row="${index}" data-id="${safe(model.id)}" role="option" aria-selected="${ids.includes(model.id)}">
              <span class="rowBox" aria-hidden="true">${ids.includes(model.id) ? icon('tick', 10, 2.5) : ''}</span>
              <span class="rowName">${safe(model.name)}</span>
              <span class="rowPrice">${formatPrice(priceForRun(model, runFor(model, run)))}</span>
              <span class="rowId">${safe(model.id)}</span>
            </div>`;
          }).join('')}
        </div>`).join('');
      if (shown.length) return list;
      const { available } = view();
      return `<div class="paletteEmpty">
        <p>${!available.length ? 'No model runs this yet.' : state.query.trim() ? `Nothing matches “${safe(state.query)}”.` : 'No models match these filters.'}</p>
        ${available.length ? '<button type="button" class="facet" data-clear>Clear filters</button>' : ''}
      </div>`;
    };

    const openPalette = () => {
      const palette = document.createElement('div');
      palette.className = 'palette';
      palette.id = 'jobPalette';
      palette.setAttribute('role', 'dialog');
      palette.setAttribute('aria-label', 'Choose operation and models');
      palette.innerHTML = `
        <div class="paletteHead">
          <div class="tabs" role="group" aria-label="Media type">
            <span class="tabHover" aria-hidden="true"></span>
            ${MEDIA.map(option => `<button class="tab" type="button" data-medium="${option}" aria-pressed="false"><span class="tabLabel">${icon(MEDIA_ICON[option], 13)}${option}</span></button>`).join('')}
            <span class="tabRule" aria-hidden="true"></span>
          </div>
          <div class="paletteSearch">
            ${icon('search', 13)}
            <input type="text" role="combobox" aria-expanded="true" aria-controls="models" aria-autocomplete="list" value="${safe(state.query)}">
          </div>
        </div>
        <div class="paletteBody">
          <div class="rail" role="group" aria-label="${state.medium} operations"></div>
          <div class="paletteModels">
            <div class="paletteFacets">
              <button class="facet" type="button" data-facet="free">Free</button>
              <span class="facetSpacer"></span>
              <span class="sortGroup" role="group" aria-label="Sort models">
                ${SORTS.map(option => `<button class="facet" type="button" data-sort="${option.key}">${option.label}</button>`).join('')}
              </span>
            </div>
            <div class="paletteList" id="models" role="listbox" aria-multiselectable="true"></div>
          </div>
        </div>
        <div class="paletteFoot">
          <span class="legend"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>⏎</kbd> toggle</span><span><kbd>esc</kbd> close</span></span>
          <span class="footSummary"></span>
        </div>`;
      picker.append(palette);
      searchField = palette.querySelector('.paletteSearch input');
      searchField.addEventListener('input', () => { state.query = searchField.value; state.active = -1; sync(); });
      searchField.addEventListener('keydown', onSearchKeys);
      palette.querySelector('.paletteList').addEventListener('pointerleave', () => {
        if (pointing) { pointing = false; highlight(-1); }
      });
      document.addEventListener('pointerdown', closeOutside);
      // The rule under a tab is measured, so it is measured again once the
      // face the tabs are set in has actually arrived.
      document.fonts?.ready.then(placeTabMarks);
      searchField.focus();
      return palette;
    };

    const closePalette = ({ refocus } = {}) => {
      state.open = false;
      state.active = -1;
      searchField = null;
      document.removeEventListener('pointerdown', closeOutside);
      picker.querySelector('.palette')?.remove();
      sync();
      if (refocus) trigger.focus();
    };

    // A click inside a shadow root is retargeted to the host by the time it
    // reaches the document, so `contains` would say no to every click in the
    // palette. The composed path still has the real node in it.
    const closeOutside = event => {
      if (!event.composedPath().includes(picker)) closePalette();
    };

    const highlight = index => {
      state.active = index;
      const palette = picker.querySelector('.palette');
      if (!palette) return;
      palette.querySelectorAll('.paletteRow').forEach(row => {
        row.classList.toggle('rowActive', Number(row.dataset.row) === index);
      });
      if (index >= 0) searchField?.setAttribute('aria-activedescendant', `model-${index}`);
      else searchField?.removeAttribute('aria-activedescendant');
      if (index >= 0 && !pointing) palette.querySelector(`[data-row="${index}"]`)?.scrollIntoView({ block: 'nearest' });
    };

    function onSearchKeys(event) {
      if (event.isComposing) return;
      if (event.key === 'Escape') { event.preventDefault(); closePalette({ refocus: true }); return; }
      if (!shown.length) return;
      // Enter without a highlight takes the top hit, which is what typing a
      // name and pressing it means. It needs no row lit to do that.
      if (event.key === 'Enter') { event.preventDefault(); toggleModel(shown[Math.max(state.active, 0)].id); return; }
      const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
      if (!step && event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      pointing = false;
      if (event.key === 'Home') return highlight(0);
      if (event.key === 'End') return highlight(shown.length - 1);
      highlight(state.active < 0 ? (step > 0 ? 0 : shown.length - 1) : (state.active + step + shown.length) % shown.length);
    }

    /** Toggling leaves the palette standing: picking five models to compare is
     *  one visit, not five. */
    function toggleModel(id) {
      const { key, selection } = view();
      const ids = selection.map(model => model.id);
      state.chosen[key] = ids.includes(id) ? ids.filter(one => one !== id) : [...ids, id];
      sync();
    }

    /** Changing the scope leaves the search standing but sends the highlight
     *  home. */
    const scope = change => {
      change();
      state.active = -1;
      sync();
      searchField?.focus();
    };

    // ---- one pass over everything ----

    function sync() {
      const now = view();
      const ids = now.selection.map(model => model.id);
      const runSig = `${now.run.seconds}|${now.run.resolution}|${now.run.audio}|${now.run.characters}`;

      attachButton.hidden = !now.usesReferences;
      referenceInput.hidden = !now.usesReferences;
      // A field that was display:none measures as one line. Coming back from an
      // operation that takes no prompt, it is measured again before it is read.
      const wasHidden = promptField.hidden;
      promptField.hidden = now.operation.prompt === false;
      if (wasHidden && !promptField.hidden) resizePrompt();
      promptField.placeholder = now.operation.label === 'Text to Speech' ? 'Write what you want to say…' : 'Describe what you imagine…';

      const attachmentSig = [
        state.medium, now.operation.label, state.scales[now.key],
        state.references.map(image => `${image.id}:${image.role}`).join(),
        (now.operation.inputs ?? []).map(label => attachmentsFor(label).map(item => item.id).join()).join('|'),
      ].join('~');
      if (region(inputsRegion, attachmentSig, () => drawInputs(now))) fitPreviews();
      inputsRegion.hidden = !inputsRegion.innerHTML.trim();

      message.textContent = state.attachmentError || now.issue || '';
      message.hidden = !message.textContent;

      region(trigger, `${state.medium}~${now.operation.label}~${ids.join()}~${state.open}`, () => drawTrigger(now));
      trigger.setAttribute('aria-expanded', String(state.open));
      if (state.open) trigger.setAttribute('aria-controls', 'jobPalette');
      else trigger.removeAttribute('aria-controls');
      trigger.setAttribute('aria-label', `Job: ${state.medium}, ${now.operation.label}, ${now.selection.length === 1 ? now.selection[0].name : now.selection.length ? `${now.selection.length} models` : 'No model'}`);

      const actionsSig = [
        state.medium, now.operation.label, state.ratios[state.medium], state.audio, state.copies,
        now.seconds, now.resolution, now.capabilities.audio,
        now.capabilities.durations.join(), now.capabilities.resolutions.join(),
      ].join('~');
      region(actions, actionsSig, () => drawActions(now));
      const submit = actions.querySelector('.submit');
      submit.disabled = !now.canSubmit;
      submit.querySelector('.submitPrice').textContent = now.price ? formatPrice(now.price) : '';

      const palette = picker.querySelector('.palette');
      if (!palette) return;

      palette.querySelectorAll('.tab').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.medium === state.medium)));
      placeTabMarks();

      const rail = palette.querySelector('.rail');
      rail.setAttribute('aria-label', `${state.medium} operations`);
      region(rail, `${state.medium}~${now.operation.label}`, () => OPERATIONS[state.medium].map(item => `
        <button class="railRow" type="button" data-operation="${safe(item.label)}" aria-pressed="${item.label === now.operation.label}">
          <span>${safe(item.label)}</span><span class="railCount">${now.runnableBy(item).length}</span>
        </button>`).join(''));

      palette.querySelector('[data-facet="free"]').setAttribute('aria-pressed', String(state.freeOnly));
      palette.querySelectorAll('[data-sort]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sort === state.sort)));

      shown = sortModels(filterModels(now.available, state.query, state.freeOnly), state.sort, now.run);
      // The list shrinks under the cursor as you type, so the highlight is
      // bounded on the way out rather than reset by an effect on the way in.
      if (state.active >= shown.length) state.active = -1;
      const list = palette.querySelector('.paletteList');
      list.setAttribute('aria-label', `${now.operation.label} models`);
      const listSig = `${state.medium}~${now.operation.label}~${state.query}~${state.sort}~${state.freeOnly}~${runSig}`;
      if (region(list, listSig, () => drawRows(now))) highlight(state.active);
      else list.querySelectorAll('.paletteRow').forEach(row => {
        const on = ids.includes(row.dataset.id);
        row.setAttribute('aria-selected', String(on));
        row.querySelector('.rowBox').innerHTML = on ? icon('tick', 10, 2.5) : '';
      });

      palette.querySelector('.footSummary').innerHTML = now.selection.length
        ? `Will run <strong>${state.copies}x</strong> on <strong>${now.selection.length} model${now.selection.length === 1 ? '' : 's'}</strong>
           <span class="summaryEstimate">${now.price ? `Est. ${formatPrice(now.price)}` : 'Metered'}</span>`
        : '';
      measurePalette(palette);
    }

    // ---- measuring ----

    /** The palette hangs off the toolbar and opens upward, so it is given the
     *  room that is actually above it. Upstream measures against the window;
     *  here the board is the window. */
    const measurePalette = palette => {
      const anchor = picker.getBoundingClientRect();
      const host = this.getBoundingClientRect();
      palette.style.maxHeight = `${Math.max(0, anchor.top - host.top - 12)}px`;
      // The board is narrower than the window it is in, so the palette is
      // measured against the board and never against the viewport.
      const width = Math.min(540, host.width - 48);
      palette.style.width = `${width}px`;
      palette.style.left = `${Math.min(0, host.right - 12 - anchor.left - width)}px`;
    };

    const placeTabMarks = () => {
      const palette = picker.querySelector('.palette');
      if (!palette) return;
      const hover = palette.querySelector('.tabHover');
      const rule = palette.querySelector('.tabRule');
      const tabs = [...palette.querySelectorAll('.tab')];
      const active = tabs.find(tab => tab.dataset.medium === state.medium);
      const hovered = tabs.find(tab => tab.dataset.hovered === 'true');
      rule.style.left = `${active.offsetLeft}px`;
      rule.style.width = `${active.offsetWidth}px`;
      hover.style.opacity = hovered ? '1' : '0';
      if (hovered) { hover.style.left = `${hovered.offsetLeft}px`; hover.style.width = `${hovered.offsetWidth}px`; }
    };

    /** A preview is as wide as the still is, inside 54–160px. */
    const fitPreviews = () => {
      root.querySelectorAll('[data-fit]').forEach(element => {
        const attachment = [...state.references, ...Object.values(state.files).flat()].find(item => item.id === element.dataset.fit);
        if (!attachment) return;
        const fit = (width, height) => {
          if (!width || !height) return;
          const next = Math.max(54, Math.min(160, 72 * width / height));
          if (Math.abs(next - attachment.width) < 0.5) return;
          attachment.width = next;
          element.closest('.preview').style.width = `${next}px`;
        };
        if (element.tagName === 'IMG') {
          if (element.complete) fit(element.naturalWidth, element.naturalHeight);
          else element.addEventListener('load', () => fit(element.naturalWidth, element.naturalHeight), { once: true });
        } else {
          element.addEventListener('loadedmetadata', () => fit(element.videoWidth, element.videoHeight), { once: true });
        }
      });
    };

    /** The field grows with what is in it and stops at its own max-height,
     *  which is a line count, not a guess. */
    const resizePrompt = () => {
      promptField.style.height = '0px';
      // Until the sheet arrives the field has no max-height to read, and the
      // measurement is taken again the moment it does.
      const limit = parseFloat(getComputedStyle(promptField).maxHeight) || 161;
      const height = Math.max(48, Math.min(promptField.scrollHeight, limit));
      promptField.style.height = `${height}px`;
      promptField.style.overflowY = promptField.scrollHeight > height ? 'auto' : 'hidden';
    };

    // ---- what the panel listens to ----

    panel.addEventListener('submit', event => event.preventDefault());
    promptField.addEventListener('input', () => { resizePrompt(); sync(); });

    attachButton.addEventListener('click', () => referenceInput.click());
    referenceInput.addEventListener('change', () => {
      attachImages([...referenceInput.files]);
      referenceInput.value = '';
    });

    trigger.addEventListener('click', () => {
      if (state.open) return closePalette();
      state.open = true;
      openPalette();
      sync();
    });

    picker.addEventListener('focusout', event => {
      if (state.open && event.relatedTarget && !picker.contains(event.relatedTarget)) closePalette();
    });

    picker.addEventListener('keydown', event => {
      if (state.open && event.key === 'Escape') { event.preventDefault(); closePalette({ refocus: true }); }
    });

    picker.addEventListener('click', event => {
      const tab = event.target.closest('.tab');
      if (tab) return scope(() => switchMedium(tab.dataset.medium));
      const rail = event.target.closest('[data-operation]');
      if (rail) return scope(() => { state.selected[state.medium] = OPERATIONS[state.medium].findIndex(item => item.label === rail.dataset.operation); });
      if (event.target.closest('[data-facet="free"]')) return scope(() => { state.freeOnly = !state.freeOnly; });
      const sort = event.target.closest('[data-sort]');
      if (sort) return scope(() => { state.sort = sort.dataset.sort; });
      if (event.target.closest('[data-clear]')) return scope(() => { state.query = ''; state.freeOnly = false; if (searchField) searchField.value = ''; });
      const row = event.target.closest('.paletteRow');
      if (row) { toggleModel(row.dataset.id); searchField?.focus({ preventScroll: true }); }
    });

    picker.addEventListener('pointerover', event => {
      const tab = event.target.closest?.('.tab');
      picker.querySelectorAll('.tab').forEach(item => { item.dataset.hovered = String(item === tab); });
      placeTabMarks();
      const row = event.target.closest?.('.paletteRow');
      if (row && event.pointerType === 'mouse' && state.active !== Number(row.dataset.row)) {
        pointing = true;
        highlight(Number(row.dataset.row));
      }
    });
    picker.addEventListener('pointerleave', () => {
      picker.querySelectorAll('.tab').forEach(tab => { tab.dataset.hovered = 'false'; });
      placeTabMarks();
    });

    picker.addEventListener('pointerdown', event => {
      // Keep the caret in the search field: a row takes the click, not the focus.
      if (event.pointerType === 'mouse' && event.target.closest('.paletteRow')) event.preventDefault();
    });
    actions.addEventListener('click', event => {
      if (event.target.closest('[data-toggle="audio"]')) { state.audio = !state.audio; sync(); }
    });

    actions.addEventListener('change', event => {
      const select = event.target.closest('[data-set]');
      if (!select) return;
      if (select.dataset.set === 'ratio') state.ratios[state.medium] = select.value;
      if (select.dataset.set === 'resolution') state.resolution = select.value;
      if (select.dataset.set === 'duration') state.duration = Number(select.value);
      if (select.dataset.set === 'copies') state.copies = Number(select.value);
      sync();
    });

    inputsRegion.addEventListener('click', event => {
      const remove = event.target.closest('[data-remove]');
      if (!remove) return;
      const id = remove.dataset.remove;
      if (remove.dataset.input) {
        const key = `${state.medium}:${remove.dataset.input}`;
        const gone = (state.files[key] ?? []).find(item => item.id === id);
        if (gone) URL.revokeObjectURL(gone.url);
        state.files[key] = (state.files[key] ?? []).filter(item => item.id !== id);
      } else {
        resolveImages(state.references.filter(image => image.id !== id));
      }
      sync();
    });

    inputsRegion.addEventListener('change', event => {
      const role = event.target.closest('[data-role]');
      if (role) {
        resolveImages(state.references.map(image => image.id === role.dataset.role ? { ...image, role: role.value } : image));
        return sync();
      }
      const scale = event.target.closest('[data-scale]');
      if (scale) { state.scales[view().key] = scale.value; return sync(); }
      const upload = event.target.closest('[data-input]');
      if (!upload) return;
      const label = upload.dataset.input;
      const key = `${state.medium}:${label}`;
      const { operation } = view();
      const picked = [...upload.files]
        .filter(file => file.type.startsWith(label === 'Video' ? 'video/' : 'image/'))
        .map(file => ({ id: uid(), file, url: URL.createObjectURL(file), width: 108, input: label }));
      if (picked.length) {
        if (!operation.multiple) for (const item of state.files[key] ?? []) URL.revokeObjectURL(item.url);
        state.files[key] = operation.multiple ? [...(state.files[key] ?? []), ...picked] : picked;
      }
      upload.value = '';
      sync();
    });

    // Drop and paste, on the panel rather than the field: the whole surface
    // takes an image.
    panel.addEventListener('dragenter', event => {
      if (!view().usesReferences || !event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      dragDepth += 1;
      panel.classList.add('dragging');
    });
    panel.addEventListener('dragover', event => {
      if (!view().usesReferences || !event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    panel.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) panel.classList.remove('dragging');
    });
    panel.addEventListener('drop', event => {
      if (!view().usesReferences || !event.dataTransfer.files.length) return;
      event.preventDefault();
      dragDepth = 0;
      panel.classList.remove('dragging');
      attachImages([...event.dataTransfer.files]);
    });
    panel.addEventListener('paste', event => {
      if (!view().usesReferences) return;
      const images = [...event.clipboardData.files].filter(file => file.type.startsWith('image/'));
      if (!images.length) return;
      event.preventDefault();
      attachImages(images);
      const text = event.clipboardData.getData('text/plain');
      if (text && event.target === promptField) {
        const { selectionStart, selectionEnd, value } = promptField;
        promptField.value = value.slice(0, selectionStart) + text + value.slice(selectionEnd);
        resizePrompt();
        sync();
      }
    });

    // The page owns the skin; this is how it hands it over, the same call
    // avo-sidebar and vercel-tabs answer.
    this.setTheme = dark => this.classList.toggle('dark', dark);
    this.setTheme(document.documentElement.dataset.theme === 'dark');

    // Everything this element hung outside its own root, taken back down.
    this.cleanup = () => {
      document.removeEventListener('pointerdown', closeOutside);
      for (const item of [...state.references, ...Object.values(state.files).flat()]) URL.revokeObjectURL(item.url);
    };

    // The stylesheet is a link inside the root, so it lands after this pass.
    // Both things this element measures — the field's height, the rule under a
    // tab — are wrong until it does.
    root.querySelector('link').addEventListener('load', () => { resizePrompt(); placeTabMarks(); }, { once: true });

    this.observer = new ResizeObserver(() => {
      resizePrompt();
      const palette = picker.querySelector('.palette');
      if (palette) measurePalette(palette);
    });
    this.observer.observe(this);
    resizePrompt();
    sync();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.cleanup?.();
  }
}

customElements.define('avo-palette', AvoPalette);
