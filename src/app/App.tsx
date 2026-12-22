import './styles/index.css';
import { ToastProvider } from '../components/ui/Toast';
import { BuyerApp } from './BuyerApp';
import { ManagerApp } from './ManagerApp';
import { isBuyerMode } from './uiMode';

export const App = () => <ToastProvider>{isBuyerMode() ? <BuyerApp /> : <ManagerApp />}</ToastProvider>;
