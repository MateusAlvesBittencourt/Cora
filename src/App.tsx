import React from 'react';
import ReactDOM from 'react-dom/client';
import SpecialistRegistration from './pages/SpecialistRegistration';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <SpecialistRegistration />
  </React.StrictMode>
);
