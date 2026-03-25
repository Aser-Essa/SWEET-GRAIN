import { BrowserRouter } from 'react-router'
import { Router } from './router'
import SmoothScroll from './components/providers/SmoothScroll'
import CustomCursor from './components/ui/CustomCursor'
import RootLayout from './layouts/RootLayout'

function App() {
  return (
    <BrowserRouter>
      <SmoothScroll>
        <CustomCursor />
        <RootLayout>
          <Router />
        </RootLayout>
      </SmoothScroll>
    </BrowserRouter>
  )
}

export default App
