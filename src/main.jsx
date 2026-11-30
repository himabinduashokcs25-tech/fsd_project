import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import WorkerStation from './WorkerStation.jsx';
import './index.css';

const appMode = import.meta.env.VITE_APP_MODE;
const Root =
  appMode === 'worker'
    ? WorkerStation
    : appMode === 'main'
      ? App
      : window.location.pathname.startsWith('/worker')
        ? WorkerStation
        : App;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
