/**
 * What can run a job, and what one run costs. A straight port of
 * avogram-waitlist/lib/sandbox/models.ts and references.ts — the pure half of
 * the panel, with the two fetches left behind: this page reads the frozen
 * catalogue in ./data.js instead. Types are gone with TypeScript; the shapes
 * they described are in the data file, one model per line.
 */

export function priceForRun(model, run) {
  const price = model.price;
  if (price.kind === 'metered') return null;
  if (price.kind === 'per-image') return { usd: price.usd, from: false };
  if (price.kind === 'per-character') return { usd: price.usd * (run.characters ?? 0), from: false };

  if (!run.seconds) return null;
  // A price from another resolution/audio combination is not an estimate for
  // this run. Unknown combinations stay unquoted instead of silently falling
  // back to the cheapest incompatible tier.
  const tiers = price.tiers.filter(tier =>
    (!tier.resolution || tier.resolution === run.resolution) &&
    (tier.audio === undefined || tier.audio === run.audio));
  const costs = tiers.map(tier => tier.costPerSecond);
  if (!costs.length) return null;
  return { usd: Math.min(...costs) * run.seconds, from: new Set(costs).size > 1 };
}

/** What a whole selection costs, `copies` runs per model. A model with no
 *  quoted price cannot be added up, so it turns the total into a floor rather
 *  than disappearing from it. */
export function priceForRuns(models, run, copies = 1) {
  let usd = 0;
  let from = false;
  let priced = 0;
  for (const model of models) {
    const price = priceForRun(model, runFor(model, run));
    if (!price) { from = true; continue; }
    usd += price.usd;
    from = from || price.from;
    priced += 1;
  }
  return priced ? { usd: usd * copies, from } : null;
}

/** Keep lower bounds explicit anywhere an estimate is displayed. */
export function formatPrice(price, withFloor = true) {
  if (!price) return 'metered';
  const digits = price.usd > 0 && price.usd < 0.01 ? 3 : 2;
  return `${withFloor && price.from ? 'from ' : ''}$${price.usd.toFixed(digits)}`;
}

export function modelsFor(models, medium, operation) {
  return models.filter(model =>
    model.medium === medium &&
    (!operation || !model.operations.length || model.operations.includes(operation)));
}

// ---- searching a catalogue of a hundred and twenty-nine ----

/** Matches the name, the id and the owner, so both "kontext" and "bfl/" land. */
export function filterModels(models, query, freeOnly) {
  const needle = query.trim().toLowerCase();
  return models.filter(model => {
    if (freeOnly && !model.free) return false;
    if (!needle) return true;
    return `${model.name} ${model.id} ${model.owner}`.toLowerCase().includes(needle);
  });
}

export function sortModels(models, sort, run) {
  const sorted = [...models];
  if (sort === 'price') {
    // A model with no per-run number cannot be ranked against one that has it,
    // so the metered ones sit at the end rather than at either extreme.
    const usd = model => priceForRun(model, runFor(model, run))?.usd ?? Number.POSITIVE_INFINITY;
    return sorted.sort((a, b) => usd(a) - usd(b) || a.name.localeCompare(b.name));
  }
  if (sort === 'new') {
    return sorted.sort((a, b) => (b.released ?? 0) - (a.released ?? 0) || a.name.localeCompare(b.name));
  }
  return sorted.sort((a, b) => a.owner.localeCompare(b.owner) || a.name.localeCompare(b.name));
}

/** Owner groups, in the order the list already stands in. Only the name sort
 *  gets them: a price-sorted list that jumps back to a heading is not sorted. */
export function groupByOwner(models) {
  const groups = [];
  for (const model of models) {
    const last = groups[groups.length - 1];
    if (last?.owner === model.owner) last.models.push(model);
    else groups.push({ owner: model.owner, models: [model] });
  }
  return groups;
}

/** The settings a model would really run at. A model that has no 8s option is
 *  priced at the duration it does have, so a row's price is never quoted for a
 *  run the model cannot perform. */
export function runFor(model, run) {
  return {
    ...run,
    seconds: settleOption(model.durations, run.seconds),
    resolution: settleOption(model.resolutions, run.resolution),
    audio: Boolean(run.audio) && (model.audio ?? false),
  };
}

/** What the selected models can do between them. One control offers the union
 *  and each model settles to its own nearest option through `runFor`, so five
 *  models with five different duration lists still make one row of choices. */
export function capabilitiesOf(models) {
  const durations = [...new Set(models.flatMap(model => model.durations ?? []))].sort((a, b) => a - b);
  const resolutions = [...new Set(models.flatMap(model => model.resolutions ?? []))]
    .sort((a, b) => resolutionRank(a) - resolutionRank(b));
  return { durations, resolutions, audio: models.some(model => model.audio) };
}

/** The catalogue mixes p-notation with hd, fhd, 2k and 4k, so the order is
 *  parsed rather than looked up: 480p, 720p, hd, 768p, 1080p, fhd, 2k, 4k. */
function resolutionRank(value) {
  if (value === 'hd') return 720;
  if (value === 'fhd') return 1080;
  const digits = Number.parseInt(value, 10);
  if (Number.isNaN(digits)) return Number.POSITIVE_INFINITY;
  return value.endsWith('k') ? digits * 1000 : digits;
}

/** Which models a selection stands on. Untouched opens on one model, and picks
 *  that cannot run the operation you switched to fall back to one rather than
 *  leaving the panel with nothing. Emptying the list on purpose is allowed:
 *  that is a state the panel shows as "No model". */
export function settleSelection(available, stored) {
  const valid = available.filter(model => stored?.includes(model.id));
  if (!stored || (stored.length > 0 && valid.length === 0)) return available.slice(0, 1);
  return valid;
}

/** Pick the value a control should stand on: the one asked for when the model
 *  has it, its first option otherwise. Keeps duration and resolution valid
 *  across a model switch. */
export function settleOption(options, wanted) {
  if (!options?.length) return undefined;
  return wanted !== undefined && options.includes(wanted) ? wanted : options[0];
}

// ---- the images, and what they mean the job is (references.ts) ----

/** Resolve the operation from the actual image roles, without discarding files. */
export function referenceOperation(medium, images) {
  if (medium === 'Image') return images.length > 1 ? 'Edit Multi Images' : images.length ? 'Edit Image' : 'Text to Image';
  if (images.some(image => image.role === 'end')) return 'Start End Frame';
  if (images.some(image => image.role === 'start')) return 'Image to Video';
  return images.some(image => image.role === 'reference') ? 'Reference to Video' : 'Text to Video';
}

export function referenceIssue(medium, operation, images) {
  if (medium === 'Image') {
    if (operation === 'Text to Image' && images.length) return 'Choose Edit Image to use the attached images.';
    if (operation !== 'Text to Image' && !images.length) return 'Add an image to continue.';
    if (operation !== 'Edit Multi Images' && images.length > 1) return 'This operation takes one image. Choose Edit Multi Images or remove the extra images.';
    return null;
  }
  const count = role => images.filter(image => image.role === role).length;
  const frames = count('start') + count('end');
  if (count('start') > 1 || count('end') > 1) return 'Use only one start image and one end image.';
  if (frames && count('reference')) return 'Use reference images or start/end images. Mark the other images as “Not used”.';
  if (operation === 'Text to Video' && (frames || count('reference'))) return 'Choose an image-based operation to use these images.';
  if (operation === 'Reference to Video' && (!count('reference') || frames)) return 'Add reference images, or change the image roles to Reference.';
  if (operation === 'Image to Video' && (count('start') !== 1 || count('end'))) return 'Choose one start image, or use Start End Frame for two frames.';
  if (operation === 'Start End Frame' && (count('start') !== 1 || count('end') !== 1)) return 'Add both a start image and an end image.';
  return null;
}
