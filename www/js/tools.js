/** Registry used to place shapes from the canvas click handler without circular imports. */

let placementHandler = null;

export function setShapePlacementHandler(handler) {
  placementHandler = handler;
}

export function placeShape(tool, pageWrapper, layoutX, layoutY) {
  if (typeof placementHandler !== 'function') return null;
  return placementHandler(tool, pageWrapper, layoutX, layoutY);
}
