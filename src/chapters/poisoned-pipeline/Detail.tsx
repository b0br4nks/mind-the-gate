import { PlainDetail } from '../../components/ui/PlainDetail'
import type { DetailProps } from '../types'
import { notes, roles } from './content'

/** Inspect pattern for chapter 3.4: a station on the way of a proposal. */
export function PoisonedPipelineDetail({ lang, selected }: DetailProps) {
  const role = selected ? roles[selected] : undefined
  return <PlainDetail lang={lang} head={role ? { name: role.name[lang], body: role.body[lang] } : null} notes={notes} />
}
