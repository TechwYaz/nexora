import Content from './Content'
import { Footer, Nav } from './Chrome'

export default function Mobile() {
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="mobile" />
      <main className="w-full"><Content variant="mobile" /></main>
      <Footer v="mobile" />
    </div>
  )
}
