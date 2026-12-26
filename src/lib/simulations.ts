import type { TrackModule } from '../../../notes/algorithms/track'
export type { Edit } from '../../../notes/algorithms/track'
export { encode, parse, run, inputHint, editableField } from '../../../notes/algorithms/input.mjs'
export { fmt } from '../../../notes/algorithms/model.mjs'

// Only modules discovered when building this revision can be requested by a diagram.
// The imports stay lazy, even when more families are added to the knowledge base.
function registry<T>(modules: Record<string, () => Promise<T>>) {
  const loaders = new Map(
    Object.entries(modules).map(([path, load]) => [
      path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')),
      load,
    ]),
  )
  return (name: string) => {
    const load = loaders.get(name)
    if (!load) throw Error('图解缺少推演模块 ' + name)
    return load()
  }
}
export const loadGroup = registry(import.meta.glob('../../../notes/algorithms/groups/*.mjs'))
export const loadTrack = registry(import.meta.glob<TrackModule>('../../../notes/algorithms/tracks/*.ts'))
