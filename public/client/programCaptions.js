// Captions are drawn over the server-composed PGM mosaic by tile position, so
// the list must have exactly one slot per visible source, in the mosaic's
// order. A caption is matched to its tile by sourceId; a slot nobody can vouch
// for stays empty rather than showing a neighbour's name.
export function alignedProgramCaptions(sourceIds, serverCaptions) {
  const ids = Array.isArray(sourceIds) ? sourceIds : [];
  const list = Array.isArray(serverCaptions) ? serverCaptions : [];
  const empty = { title: "", subtitle: "" };
  const bySource = new Map(list.filter((item) => item?.sourceId).map((item) => [item.sourceId, item]));
  return ids.map((id, index) => {
    const found = bySource.get(id) ?? (bySource.size === 0 && list.length === ids.length ? list[index] : null);
    return found ? { title: String(found.title ?? ""), subtitle: String(found.subtitle ?? "") } : empty;
  });
}
