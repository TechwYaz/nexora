import { useSearchParams } from 'react-router-dom'
import Responsive from '../../components/Responsive'
import Desktop from './Desktop'; import Tablet from './Tablet'; import Mobile from './Mobile'
import { ComingSoon } from './parts'
const Soon = { desktop: () => <ComingSoon v="desktop" />, tablet: () => <ComingSoon v="tablet" />, mobile: () => <ComingSoon v="mobile" /> }
export default function ProductListing() {
  const [params] = useSearchParams()
  // shortcut: catalog is electronics only, so Fashion shows a coming-soon page until it has products
  return params.get('c') === 'fashion' ? <Responsive {...Soon} /> : <Responsive desktop={Desktop} tablet={Tablet} mobile={Mobile} />
}
