import Content from './Content'
import { Footer, Nav } from './Chrome'

export default function Desktop() {
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="desktop" />
      <main className="w-full"><Content variant="desktop" /></main>
      <Footer v="desktop" />
    </div>
  )
}
