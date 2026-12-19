import { ciCd } from './ci-cd'
import { compromisedTool } from './compromised-tool'
import { containers } from './containers'
import { dast } from './dast'
import { dependencies } from './dependencies'
import { dependencyConfusion } from './dependency-confusion'
import { environments } from './environments'
import { iac } from './iac'
import { leastPrivilege } from './least-privilege'
import { poisonedPipeline } from './poisoned-pipeline'
import { policyGate } from './policy-gate'
import { readPipelineFile } from './read-pipeline-file'
import { recap } from './recap'
import { sast } from './sast'
import { sbom } from './sbom'
import { secrets } from './secrets'
import { signing } from './signing'
import { threatModel } from './threat-model'
import type { ChapterDef } from './types'
import { typosquatting } from './typosquatting'
import { whenItBreaks } from './when-it-breaks'
import { whatIsAPipeline } from './what-is-a-pipeline'
import { whereSecurityFits } from './where-security-fits'
import { whyAutomate } from './why-automate'

/** Built chapters, by id. Register a chapter here and set `available: true` in network.ts. */
export const chapters: Record<string, ChapterDef> = {
  [whyAutomate.id]: whyAutomate,
  [whatIsAPipeline.id]: whatIsAPipeline,
  [ciCd.id]: ciCd,
  [readPipelineFile.id]: readPipelineFile,
  [whenItBreaks.id]: whenItBreaks,
  [environments.id]: environments,
  [whereSecurityFits.id]: whereSecurityFits,
  [threatModel.id]: threatModel,
  [secrets.id]: secrets,
  [sast.id]: sast,
  [dependencies.id]: dependencies,
  [containers.id]: containers,
  [iac.id]: iac,
  [dast.id]: dast,
  [typosquatting.id]: typosquatting,
  [dependencyConfusion.id]: dependencyConfusion,
  [compromisedTool.id]: compromisedTool,
  [poisonedPipeline.id]: poisonedPipeline,
  [leastPrivilege.id]: leastPrivilege,
  [sbom.id]: sbom,
  [signing.id]: signing,
  [policyGate.id]: policyGate,
  [recap.id]: recap,
}
