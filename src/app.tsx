import { MetaProvider, Title } from '@solidjs/meta'
import { Router } from '@solidjs/router'
import { FileRoutes } from '@solidjs/start/router'
import { Suspense } from 'solid-js'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import './index.css'

export default function App() {
  return (
    <Router
      root={(props) => (
        <MetaProvider>
          <Title>fandok.github.io</Title>
          <SiteHeader />
          <Suspense>{props.children}</Suspense>
          <SiteFooter />
        </MetaProvider>
      )}
    >
      <FileRoutes />
    </Router>
  )
}
