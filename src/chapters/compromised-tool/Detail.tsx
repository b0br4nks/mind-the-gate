import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { notes, roles } from './content'

/** Inspect pattern for chapter 3.3: a station of the pipeline, or the borrowed tool. */
export function CompromisedToolDetail({ lang, selected }: DetailProps) {
  const role = selected ? roles[selected] : undefined
  return <PlainDetail lang={lang} head={role ? { name: role.name[lang], body: role.body[lang] } : null} notes={notes} />
}
