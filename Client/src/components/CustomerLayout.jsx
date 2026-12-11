import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function CustomerLayout() {
  return (<><Navbar /><main className="page"><Outlet /></main><Footer /></>);
}
