import { findChapter, network } from '../data/network'
import { t, type Lang } from '../i18n/strings'
import { useProgress } from '../lib/progress'
import { buildHash } from '../lib/router'
import { tallHomeMap, wideHomeMap } from './homeMap'
import { NetworkPlan, PlanLegend } from './metro/NetworkPlan'
import type { LineNumber } from './metro/plan'

const legend = network.map((l) => ({ line: l.number as LineNumber, name: l.name }))

interface Props {
  lang: Lang
  isCompact: boolean
  onPreview?: (chapterId: string | null) => void
}

/** The home page map: every chapter is a station that opens on click. */
export function MetroMap({ lang, isCompact, onPreview }: Props) {
  const progress = useProgress()
  return (
    <>
      <NetworkPlan
        map={isCompact ? tallHomeMap : wideHomeMap}
        ariaLabel={t('mapTitle', lang)}
        onLeave={() => onPreview?.(null)}
        point={(id) => {
          const name = findChapter(id)?.chapter.title[lang] ?? id
          const isDone = progress[id]?.done
          return {
            name,
            href: buildHash({ lang, chapterId: id }),
            ariaLabel: `${id.replace('-', '.')} ${name}${isDone ? ` (${t('seen', lang)})` : ''}`,
            isDone,
            onPreview: () => onPreview?.(id),
          }
        }}
      />
      <PlanLegend lang={lang} lines={legend} />
    </>
  )
}
