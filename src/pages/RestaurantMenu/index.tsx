import Responsive from '../../components/Responsive'
import Desktop from './Desktop'; import Tablet from './Tablet'; import Mobile from './Mobile'
export default function RestaurantMenu() { return <Responsive desktop={Desktop} tablet={Tablet} mobile={Mobile} /> }
