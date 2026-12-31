/** Registry used to place shapes from the canvas click handler without circular imports. */

let placementHandler = null;
let rectCoverHandler = null;

export function setShapePlacementHandler(handler) {
  placementHandler = handler;
}

export function placeShape(tool, pageWrapper, layoutX, layoutY) {
  if (typeof placementHandler !== 'function') return null;
  return placementHandler(tool, pageWrapper, layoutX, layoutY);
}

/** Register the objects-module factory used by Edit Text to cover original words. */
export function setRectCoverHandler(handler) {
  rectCoverHandler = handler;
}

export function placeRectCover(model) {
  if (typeof rectCoverHandler !== 'function') return null;
  return rectCoverHandler(model);
}
