// import './App.css';

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { Toaster } from "@/components/ui/sonner"
import Home from './pages/Home';
import { Layout } from './components/Layout';
import Empty from './pages/Empty';
import DockerFlow from './pages/DockerFlow';
import { Titlebar } from './features/Titlebar';


function App() {

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <>
        <Titlebar />
        <BrowserRouter>
          <Layout>
            <Toaster position="bottom-right" richColors />
            <Routes>
              <Route path="/" element={<DockerFlow />} />
              <Route path="/empty" element={<Empty />} />
              <Route path="/home" element={<Home />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </>
    </ThemeProvider>
  );
}

export default App;
