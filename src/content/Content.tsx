import { Divider } from '../components/ArchiveShell'
import type { ScanSectionId } from '../components/SiteNavigation'
import Field from './Field'
import Log from './Log'
import Garden from './Garden'
import Connect from './Connect'

export default function Content({ active, reduced }: { active: ScanSectionId | null; reduced: boolean }) {
  return <>
    <Divider/>
    <Field active={active === 'field'} reduced={reduced}/>
    <Divider/>
    <Log active={active === 'about'} reduced={reduced}/>
    <Divider/>
    <Garden active={active === 'garden'} reduced={reduced}/>
    <Divider/>
    <Connect active={active === 'contact'} reduced={reduced}/>
  </>
}
