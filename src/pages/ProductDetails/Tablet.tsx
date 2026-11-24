import Content from './Content'
import { Footer, Nav } from './Chrome'

export default function Tablet() {
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="tablet" />
      <main className="w-full"><Content variant="tablet" /></main>
      <Footer v="tablet" />
    </div>
  )
}
