import { OverlayProvider } from "overlay-kit";
import { BrowserRouter, Route, Routes } from "react-router";

import "./App.css";
import Home from "./pages/Home.tsx";
import NotePage from "./pages/Note.tsx";
import NotFoundPage from "./pages/NotFound.tsx";
import SpacePage from "./pages/Space.tsx";

function App() {
  return (
    <OverlayProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/space/:spaceId" element={<SpacePage />} />
          <Route path="/note/:noteId" element={<NotePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </OverlayProvider>
  );
}

export default App;
