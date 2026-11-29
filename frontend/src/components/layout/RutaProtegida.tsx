import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

interface Props {
  children: React.ReactNode;
}

export function RutaProtegida({ children }: Props) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/login" replace />;
  if (sesion.rol !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}
